import {startPageLoader} from './page-loader.mjs';
import {startEyeTracker} from './eye-tracker.mjs';

startPageLoader(document.getElementById('pageLoader'));
startEyeTracker(document.getElementById('eyeTracker'));
