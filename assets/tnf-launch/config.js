// Public settings only: no secret keys, service role keys or email API keys.
export const LAUNCH_CONFIG=Object.freeze({
 endpoint:'', // After deploying, set to https://YOUR-WORKER.workers.dev/api/public
 turnstileSiteKey:'',
 analyticsEnabled:false
});
