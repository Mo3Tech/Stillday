<p align="center">
  <img src="assets/icon.png" width="88" alt="">
</p>
<h1 align="center">Stillday</h1>
<p align="center">
  A private sobriety journal for iPhone, one day at a time.
</p>
<p align="center">
  <a href="#looking-for-a-meeting">Find AA or NA support</a> ·
  <a href="#try-stillday-on-your-iphone">Try Stillday</a> ·
  <a href="#privacy">Privacy</a>
</p>

<img align="right" src="docs/today.png" width="210" alt="Stillday’s Today screen with the sober date picker, five mood choices, a one-minute breathing exercise, and the first 24-hour milestone.">

## Why Stillday exists

A day counter can tell you how long it’s been. It can’t tell you what helped you get through last Friday, or who you meant to call when things got hard.

Stillday gives you a place to keep those answers close. You can write down why you chose sobriety, notice what helps, and take a minute to decide what to do next. There’s no account to create and no public score.

**Your day count is only part of your story.** If you change your sober date, your journal stays with you.

## What can I do with it?

- **Today:** Set your sober date and time, or start with a mood check-in. Add a few words if you like.
- **Journal:** Revisit past check-ins. A useful prompt: *What made today a little easier?*
- **Progress:** See the time since your start date and milestones from the first 24 hours onward.
- **Support:** Read your reason for staying sober, try a one-minute breathing exercise, or call someone you trust using a number you’ve saved.

<br clear="right">

## Looking for a meeting?

Sometimes the next step is talking to someone who’s been there. Alcoholics Anonymous and Narcotics Anonymous are peer-led fellowships that use the Twelve Steps. You don’t need Stillday to attend a meeting, and you don’t need to belong to either fellowship to use Stillday.

### Alcoholics Anonymous (AA)

AA brings together people who want to stop drinking. Members share what drinking was like for them, what helped them stop, and how they live sober today. Meetings are free. If you’re supporting someone else or just want to learn, look for an **open** meeting, where visitors can observe.

[What to expect at an AA meeting](https://www.aa.org/information-about-meetings) · [Find local AA contacts](https://www.aa.org/find-aa) · [Find in-person or online meetings with Meeting Guide](https://www.aa.org/meeting-guide-app)

### Narcotics Anonymous (NA)

NA is for people seeking recovery from drug addiction, regardless of which drugs they used. The only requirement for membership is a desire to stop using. Members share their experience and support one another in living without drugs.

[New to NA? Start here](https://na.org/) · [Find local NA contacts or a virtual meeting](https://na.org/meetingsearch/)

**Not sure what to ask?** You can start with: “I’m new. Is there a meeting I can attend today, and can I just listen?”

Stillday is independent. It is not affiliated with or endorsed by AA or NA. The app does not provide medical treatment or emergency care. If you may be physically dependent on alcohol or benzodiazepines, talk to a clinician before stopping suddenly. Withdrawal can be dangerous.

## Privacy

On iPhone, Stillday uses the device Keychain for your sober date, notes, personal reason, and support number. Stillday doesn’t sync these to a server. Keychain data can survive uninstalling, so use **Settings → Erase all data** before uninstalling if you want it removed.

The web preview uses unencrypted browser storage. Use sample entries there, and keep personal details out of public GitHub issues and screenshots.

## Try Stillday on your iPhone

This repository contains the Expo and React Native source code. To run it from a computer with Git and Node.js installed:

```sh
git clone https://github.com/Mo3Tech/Stillday.git
cd Stillday
npm ci
npm start
```

Install Expo Go on your iPhone, connect both devices to the same Wi-Fi, and scan the terminal’s QR code with the iPhone Camera. On Windows, after `npm ci`, you can also double-click **Start Stillday.cmd** to launch the development server.

For a browser preview, run `npm run web`. To check the timer and milestones, run `node --test tests/journey.test.mjs` with Node.js 24 or newer.
