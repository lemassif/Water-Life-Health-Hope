/* GWC site settings. Author: Rick Sebastian.
   Edit the values in this file. Nothing else needs to change for routine updates. */
window.GWC_CONFIG = {
  short_name: 'GWC',
  full_name: 'GWC',                  /* Spell out the full organization name here. */
  tagline: 'Water, life, health, hope.',
  mission: 'GWC works alongside communities to learn how families get, store, and use their water, and what unsafe water costs them in health, time, and money. Every project starts by listening, one household at a time.',

  /* Where the field app lives, relative to this site. */
  field_app_url: '../gwc-community-assessment/',

  /* Email sign-up. Paste the form "action" URL from your email service (Mailchimp, Constant Contact,
     Formspree, or similar). The form posts one field named "email". Leave blank to show a notice instead. */
  signup_url: '',

  /* Where the Get involved form sends messages. Leave blank to show a notice instead. */
  contact_email: '',

  /* Assessment data shown on the site. Use 'sample' until real exports are loaded into
     data/assessments.js. The site shows a banner whenever sample data is in use. */
  data_source: 'sample',

  /* Communities with fewer households than this are counted in totals
     but not shown on their own, so no family can be identified. */
  min_households_to_show: 5
};
