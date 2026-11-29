param(
    [switch] $Staged,
    [switch] $CheckOnly,
    [string] $Message = ('update website ' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'))
)

$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

function Invoke-Git([string[]] $Arguments) {
    & git -c gc.auto=0 -c maintenance.auto=false -c core.quotepath=false @Arguments
    if ($LASTEXITCODE -ne 0) { throw "git $($Arguments[0]) failed (exit $LASTEXITCODE)." }
}

function Invoke-Npm([string[]] $Arguments) {
    & npm.cmd @Arguments
    if ($LASTEXITCODE -ne 0) { throw "npm $($Arguments -join ' ') failed (exit $LASTEXITCODE)." }
}

try {
    $branch = Invoke-Git @('branch', '--show-current')
    if (-not $branch) { throw 'Select the branch to publish before running this script.' }
    $headCommit = Invoke-Git @('rev-parse', 'HEAD')
    $headTree = Invoke-Git @('rev-parse', 'HEAD^{tree}')
    $originalIndex = Invoke-Git @('write-tree')
    $usingStaged = $Staged -or $originalIndex -ne $headTree

    if ($usingStaged) {
        Write-Host 'Checking the staged files. Unstaged edits stay in the working copy.'
    } else {
        Write-Host 'Checking changes to tracked files. To include new files, stage the intended release first.'
        Invoke-Npm @('run', 'build:pages')
    }

    $artifacts = [IO.Directory]::CreateDirectory((Join-Path $PSScriptRoot '.test-artifacts')).FullName
    $runName = 'publish-' + [guid]::NewGuid().ToString('N')
    $runDir = [IO.Directory]::CreateDirectory((Join-Path $artifacts $runName)).FullName
    try {
        $snapshot = [IO.Directory]::CreateDirectory((Join-Path $runDir 'site')).FullName
        $previousIndex = $env:GIT_INDEX_FILE
        try {
            $env:GIT_INDEX_FILE = Join-Path $runDir 'index'
            Invoke-Git @('read-tree', $originalIndex)
            if (-not $usingStaged) { Invoke-Git @('add', '--update', '--', '.') }
            $tree = Invoke-Git @('write-tree')

            # A path may already be staged when ignore rules are added. Check both
            # the local rules and the ones selected for this release before export.
            $ignoreArgs = @()
            if (Test-Path -LiteralPath '.gitignore' -PathType Leaf) { $ignoreArgs += '--exclude-from=.gitignore' }
            if (Invoke-Git @('ls-files', '--', '.gitignore')) {
                $rulesPrefix = $runDir.Replace('\', '/') + '/'
                Invoke-Git @('checkout-index', "--prefix=$rulesPrefix", '--', '.gitignore')
                $ignoreArgs += "--exclude-from=${rulesPrefix}.gitignore"
            }
            if ($ignoreArgs.Count) {
                $excluded = @(Invoke-Git (@('ls-files', '--cached', '--ignored') + $ignoreArgs))
                if ($excluded.Count) {
                    $examples = ($excluded | Select-Object -First 5) -join [Environment]::NewLine
                    throw ("Release contains {0} locally excluded file(s). Review the Git index before publishing.`n{1}" -f $excluded.Count, $examples)
                }
            }

            $tooLarge = Invoke-Git @('ls-tree', '-r', '-l', $tree) | Where-Object {
                $_ -match '^\d+ blob [0-9a-f]+\s+(\d+)\t' -and [long]$Matches[1] -gt 25MB
            }
            if ($tooLarge) { throw ("Files above the Pages 25 MiB limit in this release:`n" + ($tooLarge -join "`n")) }

            # Export precisely this index, including new assets and deletions.
            $prefix = $snapshot.Replace('\', '/') + '/'
            Invoke-Git @('checkout-index', '--all', "--prefix=$prefix")
        } finally {
            $env:GIT_INDEX_FILE = $previousIndex
        }

        Push-Location -LiteralPath $snapshot
        try { Invoke-Npm @('test') } finally { Pop-Location }

        if ($CheckOnly) { Write-Host 'Release snapshot passed.'; return }
        if ((Invoke-Git @('rev-parse', 'HEAD')) -ne $headCommit -or
            (Invoke-Git @('branch', '--show-current')) -ne $branch -or
            (Invoke-Git @('write-tree')) -ne $originalIndex) {
            throw 'The branch or staged files changed during testing. Run the release again.'
        }

        if ($tree -ne $headTree) {
            if (-not $usingStaged) { Invoke-Git @('add', '--update', '--', '.') }
            if ((Invoke-Git @('write-tree')) -ne $tree) {
                throw 'The tracked files changed during testing. Review the staged release and retry.'
            }
            Invoke-Git @('diff', '--cached', '--stat')
            Invoke-Git @('commit', '-m', $Message)
        }
        $commit = Invoke-Git @('rev-parse', 'HEAD')
        if ((Invoke-Git @('rev-parse', 'HEAD^{tree}')) -ne $tree) {
            throw 'The current commit differs from the tested release.'
        }
        # This also retries a previous push when there is nothing left to commit.
        Invoke-Git @('push', 'origin', ("${commit}:refs/heads/$branch"))
        Write-Host "Pushed $commit to $branch. Cloudflare Pages can now deploy it."
    } finally {
        $resolved = (Resolve-Path -LiteralPath $runDir).Path
        if ((Split-Path -Parent $resolved) -eq $artifacts -and (Split-Path -Leaf $resolved) -eq $runName) {
            Remove-Item -LiteralPath $resolved -Recurse -Force
        }
    }
} catch {
    [Console]::Error.WriteLine($_.Exception.Message)
    exit 1
}
