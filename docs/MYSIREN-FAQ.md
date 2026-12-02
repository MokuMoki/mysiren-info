# MySiren: frequently asked questions

Research compiled 2 December 2026 for MySiren Info (unofficial). Every factual claim has a source. Labels used:

- **Confirmed**: read on the source page itself.
- **Reported**: seen only in a headline or search snippet, because the page itself blocked access.
- **Our log**: observed in alerts recorded in `data/alerts.json`.
- **Inference**: our reasoning. No official source states it.

---

## Part 1: The basics

### What is MySiren?
It is Malaysia's national emergency alert system for mobile phones. It uses **cell broadcast**: phone masts in an area broadcast one message to every compatible phone connected to them. MCMC (the communications regulator) built it with NADMA (the disaster agency), technical agencies and the telcos. Officials and the press mostly call it the **Early Warning System (EWS)** or **Cell Broadcast System (CBS)**. ([NST, 11 Oct 2026](https://www.nst.com.my/amp/news/nation/2026/10/1553260/disaster-alert-cell-broadcast-system-final-phase-live-testing-nov-19); [The Star, 19 Nov 2026](https://www.thestar.com.my/news/nation/2026/11/19/update-phones-now-to-receive-emergency-alerts-public-urged))

### Is "MySiren" the official name?
Yes, in practice. The broadcasts themselves use it: the 29 Nov national test began "MySiren UJIAN… Ujian Sistem Amaran MySiren", and the 28 Nov test was headed "UJIAN TEKNIKAL MYSIREN" (**our log**). A related-headline link on Malay Mail, dated 23 Nov, reportedly reads "MCMC: Malaysia's Early Warning System now called MySiren" (**reported**, article not opened).

### Do I need an app, registration, internet or a subscription?
No. Officials say no app, registration or subscription is needed. You don't need a phone number, SMS or mobile data either. You do need a **compatible phone** and **at least one working mobile network** in your area, from any provider. If every network in the area is down, the alert can't arrive. ([NST, 11 Oct 2026](https://www.nst.com.my/amp/news/nation/2026/10/1553260/disaster-alert-cell-broadcast-system-final-phase-live-testing-nov-19); [The Star, 19 Nov 2026](https://www.thestar.com.my/news/nation/2026/11/19/update-phones-now-to-receive-emergency-alerts-public-urged))

### Which phones can receive it?
These are MCMC's **preliminary** minimums, which are "subject to final technical verification":

| Platform | Minimum |
| --- | --- |
| iPhone | iPhone 11 or newer, on **iOS 27.2** or later |
| Android | **Android 12** or later |
| Huawei | **EMUI 16** or later |

Officials advise you to install the latest update, restart the phone, and check that Emergency Alerts are turned on. ([RTM, 19 Nov 2026](https://berita.rtm.gov.my/?p=728135); [The Vibes](https://www.thevibes.com/articles/news/129756/malaysians-urged-to-update-phones-to-avoid-missing-emergency-alerts); [The Star, 19 Nov 2026](https://www.thestar.com.my/news/nation/2026/11/19/update-phones-now-to-receive-emergency-alerts-public-urged))

The Communications Minister said older phones will keep getting **SMS** warnings, while newer phones get the pop-up. ([The Star, 19 Nov 2026](https://www.thestar.com.my/news/nation/2026/11/19/early-warning-system-to-be-tested-on-nov-23--29-says-fahmi))

### Who can send alerts, and what about?
Mainly floods and other disasters, triggered by NADMA for a specific area. The minister said the police (PDRM) and the National Security Council could also use it, for example for missing children. ([FMT, 24 Aug 2025](https://www.freemalaysiatoday.com/category/nation/2025/08/24/faster-mobile-alert-system-for-disasters-in-the-works); [Bernama, 19 Nov 2026](https://bernama.com/en/news.php?id=2636688))

So far it has also been used for a real **power outage in east Sabah**. A Severe alert went out on 26 Nov 2026 and an all-clear on 1 Dec 2026 (**our log**).

### Does it replace the river sirens and SMS warnings?
Not yet. The government says it is meant to complement the SMS warning system and eventually replace it. The river sirens run by the Drainage and Irrigation Department (JPS/DID) are a separate system that stays. ([NST, 11 Oct 2026](https://www.nst.com.my/amp/news/nation/2026/10/1553260/disaster-alert-cell-broadcast-system-final-phase-live-testing-nov-19); [Bernama, 19 Nov 2026](https://bernama.com/en/news.php?id=2636688))

---

## Part 2: Timeline

| Date | What happened | Source |
| --- | --- | --- |
| 10-11 Oct 2024 | Communications Minister Fahmi Fadzil says the government is "exploring" phone alerts before the monsoon. | [The Star](https://www.thestar.com.my/news/nation/2024/10/11/flood-warnings-on-your-phone-soon) |
| 18 Oct 2024 | **Budget 2025** is tabled. We found **no budget line** for cell broadcast or phone alerts. | (none found) |
| Nov 2024 | Fahmi says MCMC is studying a direct alert channel that doesn't use SMS. | Reported (Lowyat, The Star, NST) |
| 24 Aug 2025 | Deputy Minister Teo Nie Ching says MCMC is building location-based alerts that bypass SMS queues, and that funding was proposed for Budget 2026. | [FMT](https://www.freemalaysiatoday.com/category/nation/2025/08/24/faster-mobile-alert-system-for-disasters-in-the-works) |
| 10 Oct 2025 | **Budget 2026** gives MCMC **RM210 million** to develop an "Early Warning System". The documents don't say outright that this is the cell broadcast system (**inference** that it is). | [The Sun](https://thesun.my/malaysia-news/budget-2026-govt-allocates-over-rm3-billion-for-disaster-preparedness-and-flood-mitigation-LC15068560) |
| 26 Nov 2025 | In a written parliamentary reply, Deputy PM Zahid Hamidi says NADMA and MCMC are building a cell broadcast flood warning system to replace SMS warnings. | [NST](https://www.nst.com.my/amp/news/regional/2025/11/1323383/zahid-new-cell-broadcast-system-boost-early-flood-warning) |
| 11 Oct 2026 | Zahid says the system is in its final phase, with live testing set for 19 Nov. | [NST](https://www.nst.com.my/amp/news/nation/2026/10/1553260/disaster-alert-cell-broadcast-system-final-phase-live-testing-nov-19) |
| 18-19 Nov 2026 | Viral posts claim a public test in Selangor, KL, Kelantan and Pahang. Late on the night of 18 Nov, MCMC says it is an **internal** technical test at its Cyberjaya office. | [NST](https://www.nst.com.my/amp/news/nation/2026/11/1580873/mcmc-clarifies-nov-19-disaster-alert-system-test), [Lowyat](https://www.lowyat.net/2026/409995/mcmc-alert-system-test-internal/) |
| 19 Nov 2026 | MCMC publishes the phone requirements. Fahmi announces a simulation near Parliament on 23 Nov and a nationwide test on 29 Nov. | [The Star](https://www.thestar.com.my/news/nation/2026/11/19/early-warning-system-to-be-tested-on-nov-23--29-says-fahmi) |
| 26 Nov 2026 | First real use: a Severe alert to seven east Sabah districts about the power outage. A test simulation is also sent. | Our log |
| 28 Nov 2026 | Technical test (channel 4380) reconfirming the 29 Nov test at 10.10 am. | Our log |
| 29 Nov 2026 | **Nationwide test** as a National Alert (channel 4370), bilingual (Malay then English). | Our log |
| 1 Dec 2026 | All-clear for east Sabah. | Our log |

We found no announced date for full go-live. One report said nationwide implementation was planned by the end of 2026 ([The Star, 18 Nov 2026](https://www.thestar.com.my/news/nation/2026/11/18/disaster-alerts-coming-to-phones)).

---

## Part 3: Myths and misconceptions

### "It tracks my location." No.
Cell broadcast sends a message from masts to **every** phone in range. The sender never learns who received it or where they are. The UK government says of the same technology: "Data about you, your device or location will not be collected or shared", and it doesn't need your phone number ([gov.uk](https://www.gov.uk/alerts/how-alerts-work)). Singapore's civil defence force says the same about SG Alert. MCMC hasn't published a privacy statement, but it describes MySiren as alerts to phones in a designated area ([The Vibes](https://www.thevibes.com/articles/news/129756/malaysians-urged-to-update-phones-to-avoid-missing-emergency-alerts)). Its sender doesn't know your number either.

### "The government can read my phone through it." No.
The alert travels one way, from the mast to your phone. Your phone doesn't send anything back. (This follows from how cell broadcast works: [3GPP TS 23.041](https://www.etsi.org/deliver/etsi_ts/123000_123099/123041/18.02.00_60/ts_123041v180200p.pdf).)

### "Something is happening in four states on 19 Nov." False.
This was the most-shared rumour. MCMC said 19 Nov was "an internal technical test and will not trigger public warning alerts" ([NST](https://www.nst.com.my/amp/news/nation/2026/11/1580873/mcmc-clarifies-nov-19-disaster-alert-system-test)). MCMC was criticised for clarifying only near midnight the night before ([SCMP headline](https://www.scmp.com/week-asia/health-environment/article/3374998/malaysians-question-slow-response-over-false-mobile-flood-warning-trial), **reported**).

### "The flood warnings on WhatsApp are MySiren." No.
Fahmi said WhatsApp flood warnings circulating at the time were not part of the system. MySiren arrives as a **pop-up alert** from your phone's system, not as SMS or WhatsApp ([Bernama, 19 Nov 2026](https://bernama.com/en/news.php?id=2636688)). A WhatsApp message, an SMS with a link, or an app calling itself "MySiren" is **not** the system. Never click links in such messages. (We found no confirmed MySiren-themed scam yet, so this is a precaution.)

### "It costs money or uses my data." No.
No phone number, SMS or internet is used ([NST](https://www.nst.com.my/amp/news/nation/2026/10/1553260/disaster-alert-cell-broadcast-system-final-phase-live-testing-nov-19)). Cell broadcast isn't billed to the receiver (**inference** from how the technology works).

### "The network will be too jammed in a disaster." Less of a problem than with SMS.
SMS warnings queue up one by one. Cell broadcast sends one message per mast, so it is not affected by traffic load ([Wikipedia: Cell Broadcast](https://en.wikipedia.org/wiki/Cell_Broadcast)). That was the reason MCMC gave for moving off SMS queues ([FMT, Aug 2025](https://www.freemalaysiatoday.com/category/nation/2025/08/24/faster-mobile-alert-system-for-disasters-in-the-works)). It still needs at least one working mast nearby.

### "It went off loudly even though my phone was on silent. Is my phone broken?"
No, that's by design. The emergency alert tone plays even when a phone is set to silent ([Wikipedia: Cell Broadcast](https://en.wikipedia.org/wiki/Cell_Broadcast)). Singapore's SG Alert does the same (**reported**).

### "I'll just turn it off."
Malaysia has published **no official opt-out rules**. Two things are known:
- The 29 Nov nationwide test went out on message ID **4370** (**our log**). The international standard defines that ID as the top-level alert (Presidential, or EU-Alert Level 1), "not settable by MMI": the user can't switch it off ([3GPP TS 23.041](https://www.etsi.org/deliver/etsi_ts/123000_123099/123041/18.02.00_60/ts_123041v180200p.pdf)).
- Lower tiers such as Severe and test alerts can usually be switched off in phone settings, as in the UK ([gov.uk](https://www.gov.uk/alerts/opting-out)). Like the UK government, we advise keeping them **on**.

### "I didn't get it, so it doesn't work."
Common reasons:
1. The phone is older than the minimums above, or hasn't been updated.
2. Emergency or test alerts are switched off in settings.
3. There was no signal at the time, or flight mode was on. Without a connection to a mast nothing arrives.
4. You were outside the target area.
5. It was a **test** channel, and some phones hide those by default.

Reasons 2, 3 and 5 are **inference** from how phones handle cell broadcast. MCMC hasn't published a troubleshooting list. The UK's 2023 national test also missed some users on one network, so first tests often have gaps ([ISPreview](https://www.ispreview.co.uk/index.php/2023/04/three-uk-coughs-to-problems-with-emergency-alert-test.html)).

### "The text had strange `?` marks or ____ lines. Was it hacked?"
No. The 28 Nov test showed "MYSIREN ?" and the 29 Nov test had a long underscore line between the Malay and English parts (**our log**). The `?` is most likely a character, such as an emoji or dash, that the broadcast's text encoding couldn't carry. The phone shows a placeholder instead (**inference**). The underscore line is a divider written by the sender. MySiren Info shows the text exactly as received for this reason.

### "The header said 'Amaran Tamat' or 'Informasi', not the English tier name."
The header text is drawn by **your phone** in your phone's language. The sender doesn't write it. The same all-clear showed as "Informational – All clear alert" on an English phone and "Informasi - Amaran Tamat" on a Malay one (**our log**).

### "Budget 2025 paid for MySiren."
We found no evidence of this. Phone alerts were first floated a week before Budget 2025 was tabled, with no budget line. Funding was proposed for **Budget 2026**, which gave MCMC RM210 million for an "Early Warning System" ([The Sun](https://thesun.my/malaysia-news/budget-2026-govt-allocates-over-rm3-billion-for-disaster-preparedness-and-flood-mitigation-LC15068560)). A claim that it was an "RM235 million project funded by telcos" circulated as a headline, but **we could not find any source for it**. Treat it as unverified.

---

## Part 4: Why does iPhone need iOS 27.2, when Android works from Android 12?

**Short answer:** neither Apple nor MCMC has published the reason. The best-supported explanation matches the hypothesis: Apple must turn emergency alerts on for each country and carrier, and it ships that in an iOS or carrier-settings update. Android has an alert component that can be updated separately and configured per country.

**What is officially stated:**
- **Apple** says only that "Government Alerts are supported when using a SIM card or eSIM from a supported network provider", and that some regions don't let you turn them off. Apple publishes no list of countries and no per-country minimum iOS. Its Malaysia page says nothing about MySiren. ([Apple, 102516](https://support.apple.com/en-my/102516))
- Apple's **carrier settings** updates can "add support for features" and are installed automatically when mandatory ([Apple, 109324](https://support.apple.com/109324)). They are not specifically tied to alerts.
- The **iOS 27.2 release notes** don't mention alerts or Malaysia ([Apple developer notes](https://developer.apple.com/documentation/ios-ipados-release-notes/ios-ipados-27_2-release-notes.md)).
- **Android:** since Android 11, the alert receiver is a separate system module ("Mainline", `com.android.cellbroadcast`) that "can receive updates to functionality outside of the normal Android release cycle". Country rules are applied through configuration overlays. ([AOSP](https://source.android.com/docs/core/architecture/modular-system/cellbroadcast))

**The clearest precedent is Thailand, 2025.** Thai iPhone users got alerts only after Apple released an update for Thai SIMs, and only on **iOS 18**. iPhone X and older (which can't run iOS 18) were excluded. Reports said users would see "Carrier Settings Update: New settings required for your device have been installed". ([The Nation, 11 Apr 2025](https://www.nationthailand.com/business/tech/40048664); [The Nation/AIS, 18 Apr 2025](https://www.nationthailand.com/pr-news/pr-news/40048944)) Other countries show the same pattern, an iOS floor at launch: the UK (iOS 14.5+), Denmark (iOS 16.4+) and Germany (iOS 16.1+) (**reported**).

**Our assessment:**
1. *The government works with Apple, and an update turns it on.* **Most likely, but not officially confirmed.** It fits Thailand exactly. Apple controls alert behaviour per country and carrier, and doesn't let carriers or governments configure it themselves.
2. *Why exactly 27.2?* Probably the first iOS release Apple tested with Malaysia's networks and settings, including Malaysian alert channels and their names. (**Inference.**)
3. *Why iPhone 11?* iPhone 11 is very likely the oldest model that can run iOS 27, so "iPhone 11 or newer" probably just means "can install iOS 27.2". (**Inference.** No source states it.)
4. *Why Android 12 rather than 11?* The module exists from Android 11, so Android 12 looks like a testing or certification choice, not a technical limit. (**Inference.**)

To settle this officially, ask MCMC for its device requirements document, or check whether **Settings → General → About** shows a carrier settings update after installing iOS 27.2 on a Malaysian SIM.

---

## Part 5: How does it compare with other countries?

Cell broadcast follows one international standard ([3GPP TS 23.041](https://www.etsi.org/deliver/etsi_ts/123000_123099/123041/18.02.00_60/ts_123041v180200p.pdf)), so the same phones work worldwide. Message IDs include **4370** (top-level, can't be switched off), **4371-4378** (Extreme and Severe), **4379** (child abduction or AMBER), **4380** (monthly test), **4381** (exercise) and **4383+** (the same alerts in an additional language). MySiren used 4370 and 4380 (**our log**).

| Country | System | Since | Notes |
| --- | --- | --- | --- |
| United States | Wireless Emergency Alerts | 2012 | National (Presidential) alerts can't be disabled; others can ([Wikipedia](https://en.wikipedia.org/wiki/Wireless_Emergency_Alerts)). **Hawaii, 13 Jan 2018:** a false missile alert went out during a drill. Correction posts came after about 12 minutes, but the official cancellation alert took **38 minutes**. Since then, two-person approval and clearer drill wording have been urged ([Wikipedia](https://en.wikipedia.org/wiki/2018_Hawaii_false_missile_alert)). |
| Netherlands | NL-Alert | Nov 2012 | Free, no registration. A June 2020 test reached 90% of people aged 12+ ([Wikipedia](https://en.wikipedia.org/wiki/NL-Alert)). |
| EU | EU-Alert (EECC Art. 110) | 2022 deadline | Level 1 usually can't be turned off; lower levels can ([Wikipedia](https://en.wikipedia.org/wiki/Cell_Broadcast)). |
| United Kingdom | Emergency Alerts | National test 23 Apr 2023 | Expected to reach ~90% of phones; some Three customers missed it. Severe and Extreme alerts can be switched off, but the government advises against it ([gov.uk](https://www.gov.uk/government/news/uk-emergency-alerts-test-keep-calm-and-carry-on-this-is-just-a-test), [gov.uk opt-out](https://www.gov.uk/alerts/opting-out)). |
| Japan | ETWS / Area Mail | 2007 | Earthquake early warnings by cell broadcast. Japan's work shaped the 3GPP ETWS standard (2009) ([Impress Watch](https://k-tai.watch.impress.co.jp/docs/column/fujioka/1627119.html)). |
| South Korea | Wireless Emergency Alerts | — | The top tier (wartime or air raid) reportedly can't be blocked (**reported**). |
| Taiwan | PWS | 2016 | 4G operators were required to support it ([Taipei Times](https://www.taipeitimes.com/News/taiwan/archives/2016/04/28/2003645022)). |
| Philippines | ECBS | Mar 2017 | Required by law: RA 10639, the Free Mobile Disaster Alerts Act. Candidates reportedly misused it before the 2025 election ([Inquirer](https://www.inquirer.net/435322/ocd-comelec-hit-alert-system-misuse/)). |
| Thailand | Cell Broadcast | 2025 | iPhone support only from iOS 18. Nationwide test on 20 Jan 2026 ([The Nation](https://www.nationthailand.com/news/general/40061477)). |
| Singapore | SG Alert | 10 May 2026 | Plays even on silent. Reportedly no opt-out. No personal data collected ([The Star](https://www.thestar.com.my/aseanplus/aseanplus-news/2026/04/17/singapore-to-roll-out-new-national-alert-system-warning-public-about-terror-major-incidents-from-may-10)). |
| India | C-DOT Cell Broadcast | 2 May 2026 | Alongside the SMS-based SACHET system ([News on AIR](https://www.newsonair.gov.in/cell-broadcast-system-launched-to-enhance-disaster-communication/)). |
| Australia | AusAlert | 1 Oct 2026 | Replaces SMS alerts. National test 27 Jul 2026 reached 94% of towers ([Wikipedia](https://en.wikipedia.org/wiki/AusAlert)). |
| Indonesia | (planned) | — | Still mostly SMS blasts. Cell broadcast was planned in 2024 (**reported**). |

**Lessons from other countries:**
- First national tests always miss some people.
- False alerts happen, and the fix is fast cancellation and two-person approval.
- Opt-out rules vary, but the top tier is almost always mandatory.

---

## Still unanswered (no official source yet)

- Malaysia's official opt-out rules and the list of tiers.
- MCMC's reason for the iOS 27.2 and Android 12 minimums.
- Whether the 23 Nov Parliament simulation went ahead, and the official results of the 29 Nov test.
- The date of full go-live, and the law or directive that obliges telcos to carry alerts.
- Whether the Budget 2026 RM210 million is specifically for cell broadcast.
