import { createPilotHandler } from "../integrations/hirayama-leads/hirayama-lead.mjs";

const pilot = createPilotHandler({
  hubOrigin: process.env.HIRAYAMA_LEADS_HUB_ORIGIN,
  siteToken: process.env.HIRAYAMA_LEADS_SITE_TOKEN,
});

export default {
  fetch(request) {
    return pilot(request);
  },
};
