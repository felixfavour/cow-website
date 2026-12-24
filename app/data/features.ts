import {
  PhBookOpenText,
  PhBroadcast,
  PhBrowser,
  PhCloud,
  PhDeviceMobile,
  PhLinkSimple,
  PhMicrophone,
  PhMonitor,
  PhMonitorPlay,
  PhMusicNotes,
  PhNetwork,
  PhSquaresFour,
  PhUsersThree,
  PhVideoCamera,
  PhWifiSlash,
} from "@phosphor-icons/vue"

/**
 * One entry per /features page. The pages are all drawn by FeaturePage.vue,
 * so a new feature is a new entry here and a three-line page file.
 *
 * Copy rules: short, plain words, and only claims the product (or the Help
 * Center) already makes. In `poster` lines, a word wrapped in *stars* is set
 * thin, the rest heavy (one word per star pair).
 */

export type FeatureFaq = { question: string; answer: string }

/** The real app, shown big on the page: a silent clip, or one screenshot. */
export type FeatureClip = {
  title: [string, string]
  label: string
  video?: string
  poster?: string
  image?: string
  width?: number
  height?: number
  /** Drawn inside a phone rather than a window. */
  phone?: boolean
}

export type Feature = {
  slug: string
  /** Key in utils/ogCards.ts */
  ogCard: string
  /** utm_medium on the sign-up link */
  utm: string
  name: string
  icon: any
  /** Pastel from the system: sky, butter, coral wash, mint. */
  tint: string
  /** Which illustration FeatureArt draws */
  art: string
  imageAlt: string
  headline: [string, string]
  lede: string
  /** The plan or device it needs, said up front. */
  note?: string
  clip?: FeatureClip
  /** Its setup guide in the Help Center */
  guide?: string
  facts: { value: string; label: string }[]
  momentsTitle: [string, string]
  moments: {
    time: string
    title: string
    body: string
    link?: { label: string; href: string }
  }[]
  poster: string[]
  faqs: FeatureFaq[]
  seoTitle: string
  description: string
}

const home = (key: string) => ({ video: `/videos/home/${key}.mp4`, poster: `/videos/home/${key}-poster.webp` })

export const features: Record<string, Feature> = {
  bibleVerses: {
    slug: "bible-verses",
    ogCard: "bibleVerses",
    utm: "bible_verses",
    name: "Bible & scripture",
    icon: PhBookOpenText,
    tint: "#E2F0FF",
    art: "bible",
    imageAlt: "Searching Genesis 1:1 and projecting it live in Cloud of Worship",
    headline: ["Put scripture on screen", "in seconds"],
    lede: "Type \"Gen 1 1\" and the verse is ready to project. Every translation works offline.",
    facts: [
      { value: "Gen 1 1", label: "Type it the way you would say it out loud" },
      { value: "Offline", label: "Full text of every translation on the device" },
      { value: "Free", label: "On the Starter plan, no card needed" },
    ],
    momentsTitle: ["Sunday morning,", "with scripture ready"],
    moments: [
      {
        time: "9:30 AM",
        title: "Line up the passages",
        body: "Add the readings to your schedule ahead of time. Long passages split into readable slides on their own.",
      },
      {
        time: "10:42 AM",
        title: "The preacher says it",
        body: 'The scripture toolbar takes a reference the way you would say it. "Gen 1 1", "john 3:16". No dropdowns, no scrolling through books.',
      },
      {
        time: "10:43 AM",
        title: "The Wi-Fi drops. Nobody notices.",
        body: "Every included translation is stored on the device, so lookup, search and projection keep working.",
        link: { label: "How offline works", href: "/features/offline-first" },
      },
    ],
    poster: ["Find the verse *before*", "he finishes."],
    faqs: [
      {
        question: "How do I project Bible verses during a church service?",
        answer:
          "Open the scripture toolbar, type the reference the way you would say it (for example 'Gen 1 1' or 'john 3:16'), and the passage appears on the operator screen. Press go live and it is on the projector. Long passages are split into readable slides automatically.",
      },
      {
        question: "Can I display scripture without an internet connection?",
        answer:
          "Yes. The full text of every included translation is stored on the device, so verse lookup, full-text search and projection all keep working if the church internet drops mid service.",
      },
      {
        question: "Is Bible projection free?",
        answer:
          "Yes. Displaying Bible passages, full-text Bible search, multiple translations and quick scripture lookup are all included on the free Starter plan, with no card required.",
      },
    ],
    seoTitle: "Bible Presentation Software for Churches | Cloud of Worship",
    description:
      "Put Bible verses on the church screen in seconds. Type a reference, search the full text and switch translations live. Works offline and free to start.",
  },

  songLyrics: {
    slug: "song-lyrics",
    ogCard: "songLyrics",
    utm: "song_lyrics",
    name: "Songs & hymns",
    icon: PhMusicNotes,
    tint: "#FDEFD4",
    art: "songs",
    imageAlt: "Song lyrics on the operator screen with a verse and chorus ready to jump to",
    headline: ["Every lyric ready", "before the band is"],
    lede: "3,000+ hymns offline, 15,000+ shared songs, and your own lyrics typed once.",
    facts: [
      { value: "3,000+", label: "Hymns stored offline on the device" },
      { value: "15,000+", label: "Songs shared by other churches" },
      { value: "Free", label: "Add your own lyrics on every plan" },
    ],
    momentsTitle: ["Sunday morning,", "with every lyric ready"],
    moments: [
      {
        time: "9:15 AM",
        title: "Search once, add to the schedule",
        body: "Search the song by name and add it to your service. Most of what your team sings is already typed up.",
      },
      {
        time: "10:05 AM",
        title: "The leader goes back to the chorus",
        body: "Sunday never follows the setlist. Jump straight to any verse, the chorus or the bridge while the song is live, so nobody reads the wrong line.",
      },
      {
        time: "Any day",
        title: "Your own song, typed once",
        body: "Save your lyrics to the library and they are one search away for every future service.",
      },
    ],
    poster: ["Back *to* the", "chorus."],
    faqs: [
      {
        question: "How do I project song lyrics in church?",
        answer:
          "Search the song by name, add it to your service schedule, and send it live. While the song is playing, the song toolbar lets you jump to any verse, the chorus or the bridge without hunting through slides.",
      },
      {
        question: "How many hymns are included?",
        answer:
          "Over 3,000 hymns are included and stored offline on the device, so they can be searched and projected with or without an internet connection.",
      },
      {
        question: "Can I add my own song lyrics?",
        answer:
          "Yes, on every plan including the free Starter plan. Type the lyrics once, save them to your library, and they are one search away for future services.",
      },
      {
        question: "Is there a shared song library?",
        answer:
          "Yes. There is access to a growing library of more than 15,000 songs added by other churches, so most of what your team sings is already typed up.",
      },
    ],
    seoTitle: "Worship Lyrics Software with Hymns | Cloud of Worship",
    description:
      "Put worship song lyrics and hymns on the church screen. Search a shared song library, keep hymns offline and jump to any verse or chorus mid-song.",
  },

  liveProjection: {
    slug: "live-projection",
    ogCard: "liveProjection",
    utm: "live_projection",
    name: "Live projection",
    icon: PhMonitorPlay,
    tint: "#E3F5E9",
    art: "projection",
    imageAlt: "The operator screen beside the projector output in Cloud of Worship",
    headline: ["What you choose is", "what they see"],
    lede: "Controls stay on your screen. Only the slide you send reaches the projector.",
    facts: [
      { value: "2", label: "Screens, one source of truth" },
      { value: "0", label: "Menus or cursors on the projector" },
      { value: "Phone", label: "As a remote, from the front row" },
    ],
    momentsTitle: ["Sunday morning,", "on two screens"],
    moments: [
      {
        time: "9:50 AM",
        title: "Drag it to the projector",
        body: "Open the live output window, drag it onto the second monitor and make it full screen.",
        link: { label: "Get the desktop app", href: "/download" },
      },
      {
        time: "10:00 AM",
        title: "Only the slide goes out",
        body: "The projection window holds nothing but the slide. The congregation never sees a menu, a cursor or a half finished edit.",
      },
      {
        time: "10:30 AM",
        title: "Run it from anywhere in the room",
        body: "Connect a phone or tablet as a remote and advance slides from the front row or the sound desk. OBS can capture the same output as a window source for your livestream.",
      },
    ],
    poster: ["Send *only* what", "they should see."],
    faqs: [
      {
        question: "How do I set up a second screen for church projection?",
        answer:
          "Open the live output window and drag it onto your projector or second monitor, then make it full screen. Your schedule, editor and preview stay on the operator screen, and only the slide you send goes out.",
      },
      {
        question: "Will the congregation see my controls or my cursor?",
        answer:
          "No. The projection window renders only the live slide. Menus, editing and the rest of the interface stay on the operator window.",
      },
      {
        question: "Can I control the slides from my phone?",
        answer:
          "Yes. Connect a phone or tablet as a remote and advance slides from the front row, the sound desk or the stage rather than being tied to the laptop.",
      },
      {
        question: "Does Cloud of Worship work with OBS for livestreaming?",
        answer:
          "Yes. The live output is a separate window, so OBS and similar tools can capture it as a window source and send the same lyrics and scripture to your online congregation.",
      },
    ],
    seoTitle: "Church Projection Software | Cloud of Worship",
    description:
      "Church projection software for two screens. The controls stay on your laptop, and only the slide you send reaches the projector, TV or LED wall.",
  },

  liveTranscription: {
    slug: "live-transcription",
    ogCard: "liveTranscription",
    utm: "live_transcription",
    name: "Live transcription",
    icon: PhMicrophone,
    tint: "#FFE9E8",
    art: "transcription",
    imageAlt: "Sermon transcription detecting a Bible reference and projecting it in Cloud of Worship",
    headline: ["Every sermon, summed up", "before anyone leaves"],
    lede: "A clean summary of every sermon, with Bible references spotted along the way.",
    facts: [
      { value: "Summary", label: "Of every sermon, as nuggets you can keep" },
      { value: "Optional", label: "Bible references and voice commands" },
      { value: "You decide", label: "Nothing reaches the projector unless you send it" },
    ],
    momentsTitle: ["Sunday morning,", "while the sermon runs"],
    moments: [
      {
        time: "10:15 AM",
        title: "The preacher begins",
        body: "It listens through a microphone the software can hear the preacher through. Nothing to type.",
      },
      {
        time: "10:35 AM",
        title: "A reference is named",
        body: "It can flag the Bible references the preacher names. They show up as suggestions beside your schedule, and the operator decides what goes live.",
        link: { label: "See Bible projection", href: "/features/bible-verses" },
      },
      {
        time: "11:05 AM",
        title: "Amen. The summary is ready.",
        body: "A summary of what was actually said, gathered into nuggets your church can keep, revisit and share with people who were not in the room.",
      },
    ],
    poster: ["Sunday's *words,*", "kept."],
    faqs: [
      {
        question: "What do I get at the end of a sermon?",
        answer:
          "A summary of the sermon, gathered into nuggets your church can keep, revisit and share with people who were not in the room. It is built from the live transcript, so nothing has to be typed up afterwards.",
      },
      {
        question: "What else does live transcription do during the service?",
        answer:
          "While it is listening it can flag the Bible references the preacher names and respond to voice commands. Both are optional and follow your preferences.",
      },
      {
        question: "Does it put verses on screen automatically?",
        answer:
          "No. Detected references appear as suggestions beside your schedule. The operator decides what goes live, so a passing mention never interrupts what the congregation is looking at.",
      },
      {
        question: "What do I need to use it?",
        answer:
          "A microphone the software can hear the preacher through, and an internet connection. The rest of Cloud of Worship, including Bible and lyrics projection, works offline.",
      },
    ],
    seoTitle: "Sermon Transcription and Summaries | Cloud of Worship",
    description:
      "Transcribe the sermon live and get a summary your church can keep. It spots Bible references as they are spoken and takes voice commands too.",
  },

  browserReady: {
    slug: "browser-ready",
    ogCard: "browserReady",
    utm: "browser_ready",
    name: "Browser-ready",
    icon: PhBrowser,
    tint: "#E2F0FF",
    art: "browser",
    imageAlt: "Cloud of Worship running in a web browser",
    headline: ["No installations.", "Just start projecting."],
    lede: "Open a browser and your worship presentation is ready. Nothing to download.",
    facts: [
      { value: "0", label: "Installs needed to start" },
      { value: "Any", label: "Windows, Mac, Linux or tablet" },
      { value: "Instant", label: "Updates, with nothing to download" },
    ],
    momentsTitle: ["Sunday morning,", "from a browser tab"],
    moments: [
      {
        time: "9:00 AM",
        title: "Open a tab",
        body: "Go to app.cloudofworship.com on any computer and sign in. Your schedules, songs and settings are already there.",
      },
      {
        time: "9:05 AM",
        title: "Install it, if you like",
        body: "In Chrome or Edge, use the install icon in the address bar. It opens in its own window, and CoW Live opens fullscreen, ideal for the projection machine.",
      },
      {
        time: "Later",
        title: "Want more? There is a Windows app",
        body: "The desktop app adds native windows, NDI output for your livestream and background updates. Same account, same schedules.",
        link: { label: "Download for Windows", href: "/download" },
      },
    ],
    poster: ["Just *one* tab,", "and you're ready."],
    faqs: [
      {
        question: "Do I need to install anything?",
        answer:
          "No. Open app.cloudofworship.com in a browser on Windows, Mac, Linux, a Chromebook or a tablet, sign in, and start projecting.",
      },
      {
        question: "Can I install it like an app?",
        answer:
          "Yes. In Chrome or Edge use the install icon in the address bar. On Safari and iOS use Share, then Add to Home Screen. It then opens in its own window without browser chrome.",
      },
      {
        question: "How do updates work?",
        answer:
          "Because it is a web app, updating is instant. When a new version is out you get an update prompt, and there is nothing to download and reinstall.",
      },
      {
        question: "Is there a desktop app too?",
        answer:
          "Yes, for Windows. It adds native windows, NDI output and background updates. Everything else works the same in the browser.",
      },
    ],
    seoTitle: "Online Church Presentation Software for Mac, PC & Chromebook",
    description:
      "Run lyrics, Bible verses and slides from a web browser on Windows, Mac, Linux, a Chromebook or a tablet. Nothing to install, and free to start.",
  },

  offlineFirst: {
    slug: "offline-first",
    ogCard: "offlineFirst",
    utm: "offline_first",
    name: "Offline-first",
    icon: PhWifiSlash,
    tint: "#E3F5E9",
    art: "offline",
    imageAlt: "A You are offline notice in Cloud of Worship saying your work will be saved",
    headline: ["Keep going when", "the Wi-Fi drops"],
    lede: "Schedule, Bibles and hymns work offline, and changes sync when you're back.",
    facts: [
      { value: "Offline", label: "Schedule, Bibles, hymns and saved songs" },
      { value: "Auto", label: "Changes upload when you reconnect" },
      { value: "Nothing", label: "Is lost when the connection drops" },
    ],
    momentsTitle: ["Sunday morning,", "when the Wi-Fi goes"],
    moments: [
      {
        time: "10:08 AM",
        title: "The connection drops",
        body: 'A "You are offline" notice appears. Click Ok, got it and carry on. Nothing is lost.',
      },
      {
        time: "10:09 AM",
        title: "The service keeps running",
        body: "The slides in your schedule, the live display and the arrow keys keep working. So do Bible verses, hymns and the songs you have saved.",
      },
      {
        time: "10:40 AM",
        title: "Back online, all synced",
        body: "New slides and edits were saved on the device. They upload on their own when the connection returns.",
        link: { label: "Read the offline guide", href: "/docs/settings-and-shortcuts/offline-use" },
      },
    ],
    poster: ["Wi-Fi *drops.*", "Still, all is well."],
    faqs: [
      {
        question: "What keeps working offline?",
        answer:
          "Running the service from your schedule, the live display, Bible verses for every translation you have saved, hymn lookup, songs you have already saved, and creating or editing slides. Backgrounds and media already downloaded to the device work too.",
      },
      {
        question: "What needs a connection?",
        answer:
          "Searching the shared online song catalogue, media that has not been downloaded yet, YouTube and Vimeo embeds, sermon transcription, and seeing teammates' changes.",
      },
      {
        question: "How do I get ready before Sunday?",
        answer:
          "Save your Bible translations in Settings, and open the schedule on the media computer while you are online so videos and large images download. For the most dependable setup on Windows, use the desktop app.",
      },
      {
        question: "Will my changes be lost?",
        answer:
          "No. Changes made offline are saved on the device and uploaded automatically when you reconnect.",
      },
    ],
    seoTitle: "Offline Church Presentation Software | Cloud of Worship",
    description:
      "Church presentation software that keeps going when the Wi-Fi drops. Bibles, hymns and your schedule work offline, then sync when you reconnect.",
  },

  teamWorkflow: {
    slug: "team-workflow",
    ogCard: "teamWorkflow",
    utm: "team_workflow",
    name: "Team workflow",
    icon: PhUsersThree,
    tint: "#FDEFD4",
    art: "team",
    imageAlt: "Teammates working on the same Cloud of Worship schedule at once",
    headline: ["Prepare Sunday's", "slides together"],
    lede: "Build Sunday's slides together in real time, with slide locking so nobody overwrites.",
    facts: [
      { value: "Live", label: "Changes appear on each other's screens" },
      { value: "Locked", label: "While someone edits a slide, it is theirs" },
      { value: "1 link", label: "To invite your team" },
    ],
    momentsTitle: ["The week before,", "as a team"],
    moments: [
      {
        time: "Thu",
        title: "Songs, from home",
        body: "The worship leader adds the songs to the schedule from their own computer. Everyone else sees them appear.",
      },
      {
        time: "Sat",
        title: "Announcements, without collisions",
        body: "Two people can work on the same schedule. Slide locking stops one edit overwriting another.",
      },
      {
        time: "Sun",
        title: "One person runs the screen",
        body: "Taking a slide live stays on the media computer. A teammate at home clicking a slide never changes what the congregation sees.",
        link: { label: "How teams work", href: "/docs/teams-and-collaboration/working-as-a-team" },
      },
    ],
    poster: ["Many *contributors.*", "One congregation."],
    faqs: [
      {
        question: "Can a teammate change what is on the projector?",
        answer:
          "No, except you allow it. Taking a slide live is local to the device that owns the live window, so a teammate clicking a slide from home does not move your congregation's screen. The one exception is a phone you choose to let drive that computer's output.",
      },
      {
        question: "Will I see what my team changes?",
        answer:
          "Yes. Slide changes appear on your screen as they are made, with a short notice naming who added or deleted what.",
      },
      {
        question: "How do I invite my team?",
        answer:
          "Click Invite in the top bar. Enter email addresses, or copy an invite link and share it. Inviting people to the workspace is part of the Teams plan.",
      },
      {
        question: "What if two people edit the same slide?",
        answer:
          "Slide locking stops one person overwriting another while a slide is being edited.",
      },
    ],
    seoTitle: "Church Media Software for Teams | Cloud of Worship",
    description:
      "Church media software your whole team can use at once. Prepare lyrics, scripture and announcements together, with slide locking so nobody overwrites.",
  },

  slideTemplates: {
    slug: "slide-templates",
    ogCard: "slideTemplates",
    utm: "slide_templates",
    name: "Slides & templates",
    icon: PhSquaresFour,
    tint: "#FFE9E8",
    art: "templates",
    imageAlt: "Template designs in Cloud of Worship, with a sermon series title picked",
    headline: ["Slides that already", "look good"],
    lede: "Pick a design, type your words, and it's ready for Sunday. No design degree, no Friday night in a photo editor.",
    note: "Look through every design free. Using one needs Teams.",
    facts: [
      { value: "24", label: "Starter designs, from sermon titles to song looks" },
      { value: "7", label: "Colour themes that recolour the whole gallery" },
      { value: "1 click", label: "Gives a verse or song you already have a new look" },
    ],
    clip: {
      ...home("templates"),
      title: ["Pick it, type it,", "ready for Sunday"],
      label: "Picking a sermon title and a verse design from the template gallery in Cloud of Worship",
    },
    momentsTitle: ["From Tuesday's idea", "to Sunday's screen"],
    moments: [
      {
        time: "Tue",
        title: "The new series gets a title",
        body: "Pick Series title from the gallery, type the name, and drag the text where you want it.",
      },
      {
        time: "Sat",
        title: "The verse gets dressed up",
        body: "Choose Apply a Template on a verse or song. Your words stay. Only the design changes.",
      },
      {
        time: "Any day",
        title: "Make one your own",
        body: "Save a slide as a template and your whole church can use it next week.",
      },
    ],
    poster: ["Looks *like*", "you planned it."],
    faqs: [
      {
        question: "Can I change the words and colours?",
        answer:
          "Yes. Every text box can be edited, moved and resized. The Colour theme button recolours a design, with themes such as Cloud Purple, Sunrise, Deep Water and Christmas.",
      },
      {
        question: "Can a template restyle a song or verse I already added?",
        answer:
          "Yes. Open the slide's menu, choose Apply a Template and pick a design. Your words stay as they are.",
      },
      {
        question: "Can we save our own templates?",
        answer:
          "Yes. Choose Save as Template on a slide and your whole church finds it under the Mine tab.",
      },
      {
        question: "Are slide templates free?",
        answer:
          "Anyone can look through the gallery. Using a template on a slide is part of the Teams plan.",
      },
    ],
    guide: "/docs/building-your-service/slide-templates",
    seoTitle: "Church Slide Templates for Sermons | Cloud of Worship",
    description:
      "Church slide templates for sermon titles, scripture, songs, giving and announcements. Pick a design, type your words and put it on screen.",
  },

  stageDisplay: {
    slug: "stage-display",
    ogCard: "stageDisplay",
    utm: "stage_display",
    name: "Stage display",
    icon: PhMonitor,
    tint: "#FDEFD4",
    art: "stage",
    imageAlt: "The stage display with the current verse, the next verse, a timer and the clock",
    headline: ["The band knows", "what's next"],
    lede: "A screen just for the people on stage: this verse, the next one, a timer and the time.",
    note: "Part of the Teams plan.",
    facts: [
      { value: "Next", label: "The coming verse, so nobody turns round to look" },
      { value: "Any screen", label: "A monitor, TV, tablet or phone" },
      { value: "0", label: "Car park announcements over the lyrics" },
    ],
    clip: {
      ...home("stage"),
      width: 960,
      height: 540,
      title: ["What the", "band sees"],
      label: "The stage display changing as the operator moves through a service in Cloud of Worship",
    },
    momentsTitle: ["Sunday morning,", "from the stage"],
    moments: [
      {
        time: "8:30 AM",
        title: "Share it with the band",
        body: "Copy the stage display link and drop it in the group chat. It opens on any phone or tablet with a browser.",
      },
      {
        time: "10:05 AM",
        title: "The singer sees verse two coming",
        body: "Now and Next sit side by side, and the words grow to fill the screen.",
      },
      {
        time: "11:10 AM",
        title: "The preacher sees the time",
        body: "Start a private countdown. The stage sees it. The congregation never does.",
      },
    ],
    poster: ["Eyes *on the*", "people."],
    faqs: [
      {
        question: "What is a stage display?",
        answer:
          "It is a screen that faces the stage, also called a confidence monitor. It shows singers and speakers what is live, what comes next, a timer and the clock.",
      },
      {
        question: "Can I use a phone or tablet as a stage display?",
        answer:
          "Yes. Copy the stage display link from the Go Live menu and open it on any device with a browser.",
      },
      {
        question: "Can someone on stage change the slides by mistake?",
        answer:
          "No. Nothing on the stage display can edit a slide or take one live.",
      },
      {
        question: "Is the stage display free?",
        answer: "The stage display is part of the Teams plan.",
      },
    ],
    guide: "/docs/going-live/stage-display",
    seoTitle: "Church Stage Display Software | Cloud of Worship",
    description:
      "A stage display (confidence monitor) for your band and preacher: this verse, the next one, a timer and the clock. Works on a TV, tablet or phone.",
  },

  phoneRemote: {
    slug: "phone-remote",
    ogCard: "phoneRemote",
    utm: "phone_remote",
    name: "Phone remote",
    icon: PhDeviceMobile,
    tint: "#E3F5E9",
    art: "phone",
    imageAlt: "A song open on a phone, with the same verse on the projector",
    headline: ["Run the screen", "from your pocket"],
    lede: "Add a song, find a verse and change the slide from your phone, wherever you're sitting.",
    note: "Free on your phone. Controlling another computer's screen needs Teams.",
    facts: [
      { value: "1 screen", label: "You pick which one. Your phone changes nothing else" },
      { value: "iOS, Android", label: "Opens in your browser. No app store needed" },
      { value: "Free", label: "Build a whole service on your phone" },
    ],
    clip: {
      ...home("phone"),
      width: 780,
      height: 1560,
      phone: true,
      title: ["Tap the verse.", "It's on screen."],
      label: "Taking a song live and moving between verses on a phone in Cloud of Worship",
    },
    momentsTitle: ["Sunday morning,", "away from the desk"],
    moments: [
      {
        time: "8:10 AM",
        title: "Finish the plan on the way",
        body: "Add the last song and the reading from your phone. They're on the church laptop before you arrive.",
      },
      {
        time: "10:20 AM",
        title: "The pastor changes the closing song",
        body: "Search a line you remember, add it, and it's in the schedule. No running to the back.",
      },
      {
        time: "10:45 AM",
        title: "Change the slide from your seat",
        body: "Pick the projector on the Live tab and tap a slide. The desk can always see who is in control.",
      },
    ],
    poster: ["Sunday, *from*", "row three."],
    faqs: [
      {
        question: "Can I control church slides from my phone?",
        answer:
          "Yes. Open app.cloudofworship.com on your phone, choose the computer driving the projector on the Live tab, and tap a slide to take it live. This needs the Teams plan.",
      },
      {
        question: "Do I need to install an app?",
        answer:
          "No. It runs in your phone's browser. You can add it to your home screen so it opens like an app.",
      },
      {
        question: "Can someone take over our screen by accident?",
        answer:
          "A phone controls only the one screen you pick, and the operator sees who is in control. You can switch phone control off on the church computer at any time.",
      },
    ],
    guide: "/docs/teams-and-collaboration/using-cloud-of-worship-on-your-phone",
    seoTitle: "Control Church Slides from Your Phone | Cloud of Worship",
    description:
      "Change the church projector from your phone. Add a song, find a verse and move the slides on iPhone or Android, with no app to install.",
  },

  liveStreaming: {
    slug: "live-streaming",
    ogCard: "liveStreaming",
    utm: "live_streaming",
    name: "Live streaming",
    icon: PhBroadcast,
    tint: "#E2F0FF",
    art: "streaming",
    imageAlt: "Pre-stream checks passing in Cloud of Worship, over the live slide",
    headline: ["Stream straight", "to YouTube"],
    lede: "Press Go live and your slides, cameras and sound go out, with no other software. Facebook and your own server work too.",
    note: "In beta, on the Windows desktop app. A paid feature.",
    facts: [
      { value: "1 click", label: "Opens the live screen and starts the stream" },
      { value: "Up to 4K", label: "If your computer and internet can carry it" },
      { value: "0", label: "Other programs to open, set up or learn" },
    ],
    clip: {
      ...home("stream"),
      title: ["All good.", "Ready when you are."],
      label: "Choosing Go live and stream in Cloud of Worship, passing the checks and going live",
    },
    momentsTitle: ["Sunday morning,", "for the folks at home"],
    moments: [
      {
        time: "9:40 AM",
        title: "Check before anyone is watching",
        body: "Your internet, sound and picture quality are tested first, so problems show up before the service does.",
      },
      {
        time: "10:00 AM",
        title: "Go live and stream",
        body: "One choice in the Go Live menu. A bar along the bottom tells you how the stream is doing.",
      },
      {
        time: "10:30 AM",
        title: "Fix the sound as you go",
        body: "The mixer has your microphone and the app's own sound, with a delay to match voice and lips.",
      },
      {
        time: "12:05 PM",
        title: "Keep a copy",
        body: "Save the whole service on your computer while it streams, for the folks who missed it.",
      },
    ],
    poster: ["Church, *for the*", "folks at home."],
    faqs: [
      {
        question: "How do I live stream my church service to YouTube?",
        answer:
          "Paste your YouTube stream key into Cloud of Worship once. On Sunday, choose Go live and stream. Your slides, cameras and sound go straight to YouTube.",
      },
      {
        question: "Do I still need OBS or vMix?",
        answer:
          "No, not to go live. If you already use OBS or vMix and like it, you can keep it and send your slides there instead.",
      },
      {
        question: "Where else can I stream?",
        answer:
          "You can choose Facebook, or any service that gives you a server address and stream key, such as Vimeo, Twitch, Restream or Boxcast. YouTube is the best tested, so try a short private stream first with the others.",
      },
      {
        question: "What do I need?",
        answer:
          "The Cloud of Worship desktop app for Windows, a paid plan, and steady internet. For 1080p, aim for 2.5 to 5 Mbps of upload. Streaming is in beta.",
      },
    ],
    guide: "/docs/going-live/streaming-to-youtube",
    seoTitle: "Church Live Streaming Software | Cloud of Worship",
    description:
      "Live stream your church service to YouTube with slides, cameras and sound from one app. Check everything before you go live, and keep a recording.",
  },

  cameras: {
    slug: "cameras",
    ogCard: "cameras",
    utm: "cameras",
    name: "Cameras & slide pairs",
    icon: PhVideoCamera,
    tint: "#FDEFD4",
    art: "cameras",
    imageAlt: "A camera on the preacher beside the verse being read",
    headline: ["The preacher", "and the verse"],
    lede: "Plug in a camera and put it on screen, on its own or next to your lyrics and scripture.",
    note: "Cameras are on every plan. Slide pairs need Teams.",
    facts: [
      { value: "4", label: "Ways to put a camera and a slide together" },
      { value: "USB", label: "Webcams and capture cards both work" },
      { value: "Anyone's", label: "Use a camera on a teammate's computer (Teams)" },
    ],
    clip: {
      video: "https://media.cloudofworship.com/open/marketing/camera-pairs.mp4",
      poster: "/features/posters/livestream.webp",
      title: ["Two slides,", "one screen"],
      label: "Pairing a camera with scripture slides in Cloud of Worship",
    },
    momentsTitle: ["Sunday morning,", "with a camera on"],
    moments: [
      {
        time: "9:20 AM",
        title: "Add the camera like any slide",
        body: "Pick your webcam or capture card, see the picture, and add it to the schedule.",
      },
      {
        time: "10:40 AM",
        title: "Pair it with the reading",
        body: "Side by side, picture in picture, a caption or a lower third. The verses move on and the camera stays.",
      },
      {
        time: "11:15 AM",
        title: "Show the baptism to the back row",
        body: "Put the camera full screen, then go straight back to the words.",
      },
    ],
    poster: ["Everyone *gets the*", "front row."],
    faqs: [
      {
        question: "Which cameras work?",
        answer:
          "Any camera your computer can see, such as a USB webcam or a camera through a capture card.",
      },
      {
        question: "Can I show the preacher and the scripture together?",
        answer:
          "Yes. That is a slide pair. Choose side by side, picture in picture, caption or lower third. Slide pairs are part of the Teams plan.",
      },
      {
        question: "Will the camera's microphone cause feedback?",
        answer:
          "No. A camera's microphone is never played through the projector automatically.",
      },
    ],
    guide: "/docs/building-your-service/slide-pairs",
    seoTitle: "Church Camera and Lyrics on One Screen | Cloud of Worship",
    description:
      "Show a live camera on the church projector, on its own or side by side with lyrics and scripture. Works with webcams and HDMI capture cards.",
  },

  obsVmix: {
    slug: "obs-vmix",
    ogCard: "obsVmix",
    utm: "obs_vmix",
    name: "OBS & vMix",
    icon: PhLinkSimple,
    tint: "#E3F5E9",
    art: "obs",
    imageAlt: "The Cloud of Worship livestream link added to OBS as a browser source",
    headline: ["Your slides in OBS,", "with one link"],
    lede: "Paste it once as a browser source. Your lyrics and verses follow along on the stream.",
    note: "Free churches get 5 sessions. Unlimited on Teams.",
    facts: [
      { value: "1 link", label: "Copy it from the Go Live menu" },
      { value: "0", label: "Cables or capture cards between computers" },
      { value: "5 free", label: "Livestream sessions before you need Teams" },
    ],
    momentsTitle: ["Sunday morning,", "at the stream desk"],
    moments: [
      {
        time: "9:15 AM",
        title: "Paste the link",
        body: "Choose Copy livestream link, then add it as a browser source in OBS or vMix.",
      },
      {
        time: "10:05 AM",
        title: "The operator clicks. The stream follows.",
        body: "People at home see the same verse as the room, with no second person retyping lyrics.",
      },
      {
        time: "Next week",
        title: "Fresh schedule, fresh link",
        body: "Each service has its own link, so copy a new one when you switch schedules.",
      },
    ],
    poster: ["Type it *once.*", "Show it twice."],
    faqs: [
      {
        question: "How do I add church lyrics to OBS?",
        answer:
          "In Cloud of Worship, open Go Live and choose Copy livestream link. In OBS, add a Browser Source and paste the link. The slides change when you change them.",
      },
      {
        question: "Does it work with vMix?",
        answer:
          "Yes. It works with vMix and any other software that can show a web page as a source.",
      },
      {
        question: "Do both computers need to be in the same building?",
        answer:
          "No. The link works anywhere with internet, so your stream desk can be in another room or another city.",
      },
      {
        question: "Can I stream without OBS or vMix?",
        answer:
          "Yes. The desktop app can stream straight to YouTube, Facebook or your own server. That is in beta and needs a paid plan.",
      },
    ],
    guide: "/docs/going-live/livestream-output-obs-vmix",
    seoTitle: "Church Lyrics in OBS and vMix | Cloud of Worship",
    description:
      "Add church lyrics and Bible verses to OBS or vMix as a browser source. One link, no capture card, and it follows whatever is on the screen.",
  },

  ndiOutput: {
    slug: "ndi-output",
    ogCard: "ndiOutput",
    utm: "ndi_output",
    name: "NDI output",
    icon: PhNetwork,
    tint: "#FFE9E8",
    art: "ndi",
    imageAlt: "Cloud of Worship's live output picked as an NDI source on another computer",
    headline: ["Your slides,", "without the cable"],
    lede: "Send the live screen over your church network, so your video desk picks it like another camera.",
    note: "Free, on the Windows desktop app.",
    facts: [
      { value: "0", label: "Capture cards or cables between computers" },
      { value: "Up to 4K", label: "At 30 or 60 frames a second, on a fast wired network" },
      { value: "Free", label: "On every plan" },
    ],
    clip: {
      image: "/images/products/ndi-settings.webp",
      width: 1532,
      height: 875,
      title: ["It's one switch,", "in Settings"],
      label: "NDI settings in Cloud of Worship, with the broadcast switch, quality and status",
    },
    momentsTitle: ["Sunday morning,", "at the video desk"],
    moments: [
      {
        time: "8:45 AM",
        title: "Switch it on",
        body: "Turn on Broadcast live output over NDI. It starts with the live screen from then on.",
      },
      {
        time: "9:00 AM",
        title: "Pick it like a camera",
        body: "Choose CoW Live Output in OBS, vMix, TriCaster or any NDI switcher on the same network.",
      },
      {
        time: "10:30 AM",
        title: "Play the video, sound and all",
        body: "Sound from videos and songs goes with the picture, so the stream hears what you play.",
      },
    ],
    poster: ["Lose *the*", "long cable."],
    faqs: [
      {
        question: "What is NDI?",
        answer:
          "NDI sends video between computers over your local network. It replaces the cable and capture card you would need otherwise.",
      },
      {
        question: "What do I need to use NDI?",
        answer:
          "The Cloud of Worship desktop app for Windows, the free NDI Tools from ndi.video, and both computers on the same network. Wired is best.",
      },
      {
        question: "Which programs can receive it?",
        answer:
          "OBS, vMix, TriCaster and any other NDI receiver on the same network. Look for CoW Live Output.",
      },
      {
        question: "Is NDI output free?",
        answer: "Yes, on every plan.",
      },
    ],
    guide: "/docs/going-live/ndi-output",
    seoTitle: "NDI Church Presentation Software | Cloud of Worship",
    description:
      "Send church slides over NDI to OBS, vMix, TriCaster or any NDI switcher. No capture card needed, and free on the Windows desktop app.",
  },

  churchCloud: {
    slug: "church-cloud",
    ogCard: "churchCloud",
    utm: "church_cloud",
    name: "Church Cloud",
    icon: PhCloud,
    tint: "#E2F0FF",
    art: "cloud",
    imageAlt: "A church's cloud with its space left, and a list of past sermons",
    headline: ["Your church's", "own little cloud"],
    lede: "Your church's pictures, videos, past sermons and team, all in one place.",
    note: "Free for every church. Inviting your team needs a paid plan.",
    facts: [
      { value: "500 MB", label: "Free for every church. 10 GB on Teams" },
      { value: "Every", label: "Sermon you transcribe, with its verses" },
      { value: "Safe", label: "A file still on a slide can't be deleted" },
    ],
    clip: {
      ...home("cloud"),
      title: ["Everything your", "church has saved"],
      label: "Opening a church's cloud in Cloud of Worship to see its storage, uploads and past sermons",
    },
    momentsTitle: ["The week after,", "still in order"],
    moments: [
      {
        time: "Mon",
        title: "What was that verse again?",
        body: "Open Sunday's sermon and find every passage, with the time it was mentioned.",
      },
      {
        time: "Wed",
        title: "Clear out last year's flyers",
        body: "See what takes up room and delete what you don't need. Anything still on a slide stays put.",
      },
      {
        time: "Fri",
        title: "Someone new joins the team",
        body: "Invite them from the Cloud, and they see the same files and sermons you do.",
      },
    ],
    poster: ["Nothing *lost*", "after Sunday."],
    faqs: [
      {
        question: "How much space do we get?",
        answer: "Free churches get 500 MB. Teams gets 10 GB, and Teams Plus gets 20 GB.",
      },
      {
        question: "Can I delete a file by mistake?",
        answer:
          "Files used on a slide, in a saved schedule or as your logo can't be deleted. For anything else you confirm first, and a deleted file can't be brought back.",
      },
      {
        question: "Where do past sermons come from?",
        answer:
          "Every sermon you transcribe in Cloud of Worship is saved here when you stop, with its date, preacher and scriptures.",
      },
    ],
    guide: "/docs/teams-and-collaboration/your-church-cloud",
    seoTitle: "Church Cloud: Media Storage and Sermons | Cloud of Worship",
    description:
      "Keep your church's pictures, videos, past sermons and media team in one place. Every church gets 500 MB of storage free, with nothing to set up.",
  },
}
