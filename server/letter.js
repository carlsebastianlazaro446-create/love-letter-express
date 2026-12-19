/**
 * Customize your anniversary letter here!
 * Every field below is served by Express at GET /api/letter.
 * Swap in her name, your start date, favorite memories, and inside jokes.
 */
export const letterData = {
  meta: {
    pageTitle: 'For My Love — Happy Anniversary',
    anniversaryLabel: 'Our Anniversary',
    // Date you started dating (ISO format with timezone offset recommended)
    startDate: '2024-12-20T00:00:00+08:00',
    startedLabel: 'Since December 20, 2024',
    locationTag: 'Under the same stars',
  },
  envelope: {
    recipient: 'Love',
    subtitle: 'Hand-delivered by the night sky',
    sender: 'Carl',
    stampLabel: 'AIR MAIL · DEC 20',
    sealHint: 'Tap the wax seal to open your letter',
  },
  song: {
    sectionKicker: 'Our Song',
    title: 'Press play while you read',
    trackName: 'Syempre',
    artist: 'Willie Revillame',
    spotifyTrackId: '1zMUvVkAyYw9NTwDw72Ode',
    spotifyUrl: 'https://open.spotify.com/track/1zMUvVkAyYw9NTwDw72Ode',
    note: 'Tap play right here while reading, or open in Spotify for the full song.',
  },
  letter: {
    date: 'December 20, 2026',
    salutation: 'My dearest Love,',
    paragraphs: [
      'Happy anniversary! If you had told me when we first met that I would happily share my fries, lose arguments about which movie to watch, and look forward to literally any random Tuesday as long as it has you in it, I would have laughed — and then immediately fallen for you anyway.',
      'Somehow you have a superpower for turning ordinary moments into my favorite memories. Late-night snacks, terrible singing in the car, overthinking dinner for forty-five minutes only to order the exact same thing we always get — I would not trade a single minute of it.',
      'Thank you for being my calm when everything gets loud, my loudest cheerleader when I doubt myself, and the only person whose laugh can completely fix a bad day in under three seconds.',
      'Watching us grow together over this past chapter has been the easiest and best adventure of my life. So here is to every inside joke, every sleepy goodnight, every future trip we still owe ourselves — and to choosing you, again and again, under every night sky ahead.',
    ],
    closing: 'Always yours (and still stealing your hoodies),',
    signature: 'Carl',
    postscript:
      'P.S. Scroll down — I kept track of our time together, a few of my favorite memories, and a handful of reasons I am ridiculously lucky to love you.',
  },
  counterFunFacts: [
    'Countless terrible jokes told (most of them by me)',
    'Still zero regrets about letting you pick the restaurant',
    'Every single second better than the last',
  ],
  milestones: [
    {
      date: 'Dec 20, 2024',
      title: 'The Day Everything Clicked',
      tag: 'Chapter 01',
      description:
        'Our official start. Replace this with where you were, what happened, or the exact moment you knew she was special.',
      icon: 'crescent',
    },
    {
      date: 'Feb 2025',
      title: 'Our First Unforgettable Date',
      tag: 'Core Memory',
      description:
        'That one plan that either went completely right or hilariously wrong — and somehow ended up being perfect anyway.',
      icon: 'star',
    },
    {
      date: 'Jun 2025',
      title: 'That Inside Joke We Still Refuse to Explain',
      tag: 'Certified Classic',
      description:
        'Swap this for a trip, a late-night drive, a rainy day, or a moment that makes both of you laugh on sight.',
      icon: 'spark',
    },
    {
      date: 'Dec 2025',
      title: 'Our First Full Orbit Around the Sun',
      tag: 'Milestone',
      description:
        'A whole year of learning your coffee order, your favorite songs, and how lucky I am to be on your team.',
      icon: 'orbit',
    },
    {
      date: 'Dec 20, 2026',
      title: 'Right Here, Right Now',
      tag: 'Today',
      description:
        'Still my favorite notification, my favorite laugh, and my favorite person to do life with. More chapters coming soon.',
      icon: 'heart',
    },
  ],
  reasons: [
    {
      teaser: 'Your laugh',
      detail:
        'It is genuinely contagious. Even on days when I am trying to be serious, you win in two seconds flat.',
    },
    {
      teaser: 'How you care',
      detail:
        'You notice the tiny details nobody else catches — the quiet check-ins, the little reminders, the warmth you bring into every room.',
    },
    {
      teaser: 'Our playlist chaos',
      detail:
        'We can jump from dramatic ballads to goofy throwbacks in the same car ride and act like it is a Grammy performance.',
    },
    {
      teaser: 'Your food decisions',
      detail:
        'Even when you say "I am fine with anything," we both know the real answer is waiting for me to guess correctly.',
    },
    {
      teaser: 'How safe you feel',
      detail:
        'With you, I never have to pretend to be anything other than myself. Being in your corner feels like coming home.',
    },
    {
      teaser: 'Your stubborn brilliance',
      detail:
        'When you set your mind on something, nothing stands a chance. I admire how hard you work and how brightly you shine.',
    },
    {
      teaser: 'Quiet moments',
      detail:
        'We do not even need big plans. Doing absolutely nothing together is still somehow my favorite weekend activity.',
    },
    {
      teaser: 'Choosing me',
      detail:
        'Out of everyone in the world, I still cannot believe I get to hold your hand and call you mine.',
    },
  ],
  replySection: {
    heading: 'Leave a note under the stars',
    subtitle: 'Write me a quick reply, a favorite memory, or a demand for anniversary snacks. It saves straight to our little keepsake book.',
    placeholder: 'Write something sweet, funny, or brutally honest...',
    moods: [
      { id: 'smiling', label: 'Smiling', symbol: '✦' },
      { id: 'teary', label: 'Happy tears', symbol: '☽' },
      { id: 'laughing', label: 'Laughing', symbol: '✧' },
      { id: 'hug', label: 'Come hug me', symbol: '♡' },
    ],
  },
}
