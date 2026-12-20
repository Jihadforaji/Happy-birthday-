export interface ParadeCatConfig {
  id: 'welcome' | 'cake' | 'dancing' | 'flower' | 'gift' | 'baby';
  name: string;
  role: string;
  message: string;
  furColor: string;
  bellyColor: string;
  earInnerColor: string;
  accentColor: string;
  hasMysteryGift?: boolean;
  mysteryRevealMessage?: string;
}

export interface WishCardConfig {
  id: string;
  title: string;
  subtitle: string;
  message: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  motif: 'heart' | 'star' | 'smile' | 'crown' | 'flower' | 'cat';
}

export interface MysteryBoxConfig {
  id: string;
  label: string;
  boxColor: string;
  ribbonColor: string;
  revealKind: 'wish' | 'kitten' | 'compliment';
  title: string;
  message: string;
}

export interface BirthdayConfig {
  herName: string;
  yourName: string;
  birthdayDate: string;
  theme: 'pastel-dream';
  enableMusic: boolean;
  openingGreeting: string;
  openingPrompt: string;
  openingButton: string;
  explosionHeadline: string;
  explosionSubheadline: string;
  birthdayMessage: string;
  letterIntro: string;
  letterMessage: string;
  letterClosing: string;
  finalHeadlinePrefix: string;
  finalTagline: string;
  themeColors: {
    babyPink: string;
    pastelPurple: string;
    babyBlue: string;
    creamWhite: string;
    softPeach: string;
    lavender: string;
  };
  paradeCats: ParadeCatConfig[];
  wishes: WishCardConfig[];
  mysteryBoxes: MysteryBoxConfig[];
  hiddenKittenMessage: string;
  catchHeartsReward: string;
  loveMeterOverflowMessage: string;
}

/**
 * Easy personalization config:
 * Edit herName, yourName, birthdayDate, letterMessage, wishes, or colors here!
 */
export const birthdayConfig: BirthdayConfig = {
  herName: 'Lamisa',
  yourName: 'its me🙂',
  birthdayDate: 'Your Special Day',
  theme: 'pastel-dream',
  enableMusic: true,
  openingGreeting: 'Heyyy! Someone has a special surprise for you! 💗',
  openingPrompt: 'Touch the gift to open your surprise!',
  openingButton: 'OPEN YOUR SURPRISE ✨',
  explosionHeadline: "IT'S YOUR SPECIAL DAY!!!",
  explosionSubheadline: 'THE BIRTHDAY CATS HAVE ARRIVED! 🐱',
  birthdayMessage: 'Stay cute, stay happy, and keep shining brighter every single day.',
  letterIntro: "Wait... there's one last thing for you.",
  letterMessage: `Hey Lamisa! Today is all about you!

I hope this little surprise made you smile, because you deserve so many beautiful moments in life.

May every new day bring you closer to your dreams. May your heart always find happiness, your eyes always have reasons to sparkle, and your life be filled with unforgettable memories.

Never forget how special you are. Keep smiling, keep shining, and never stop being yourself.

No matter how many birthdays come and go, I hope this one becomes a beautiful little memory.

Once again...
HAPPIEST BIRTHDAY TO YOU! 🎂💗

With lots of love,
its me🙂`,
  letterClosing: 'Sending you infinite hugs! 🐱💗',
  finalHeadlinePrefix: 'HAPPY BIRTHDAY,',
  finalTagline: 'STAY CUTE. STAY HAPPY. KEEP SHINING! ✨',
  themeColors: {
    babyPink: '#FFC6DC',
    pastelPurple: '#DCCBFF',
    babyBlue: '#BDEBFF',
    creamWhite: '#FFF8F0',
    softPeach: '#FFD6C0',
    lavender: '#C7B5FF',
  },
  paradeCats: [
    {
      id: 'welcome',
      name: 'Mochi',
      role: 'The Welcome Cat',
      message: 'HAPPIEST BIRTHDAY TO YOUUU! 💗',
      furColor: '#fff9f5',
      bellyColor: '#ffffff',
      earInnerColor: '#ffbfd6',
      accentColor: '#ff6ba6',
    },
    {
      id: 'cake',
      name: 'Biscuit',
      role: 'The Cake Cat',
      message: "Here's a cake made with extra love! 🎂",
      furColor: '#ffbe82',
      bellyColor: '#fff4e6',
      earInnerColor: '#ff9fae',
      accentColor: '#ff7d54',
    },
    {
      id: 'dancing',
      name: 'Groove',
      role: 'The Dancing Cat',
      message: "NO SADNESS ALLOWED TODAY! IT'S PARTY TIME! 😹",
      furColor: '#b7c0d1',
      bellyColor: '#e8edf7',
      earInnerColor: '#f7b2c7',
      accentColor: '#6f73d2',
    },
    {
      id: 'flower',
      name: 'Petal',
      role: 'The Flower Cat',
      message: 'Sending you a million flowers and smiles! 🌸',
      furColor: '#ffd4e4',
      bellyColor: '#fff5f9',
      earInnerColor: '#ff90ba',
      accentColor: '#e8558f',
    },
    {
      id: 'gift',
      name: 'Tux',
      role: 'The Gift Cat',
      message: 'I brought one more mystery box just for you! Tap the gift!',
      furColor: '#3a3544',
      bellyColor: '#fffdf9',
      earInnerColor: '#ffb5cf',
      accentColor: '#a287f4',
      hasMysteryGift: true,
      mysteryRevealMessage: 'May all your dreams come true! 🎁',
    },
    {
      id: 'baby',
      name: 'Peanuts',
      role: 'The Tiny Baby Cat',
      message: 'YOU DESERVE ALL THE HAPPINESS IN THE WORLD! 🥺💗',
      furColor: '#fff0db',
      bellyColor: '#ffffff',
      earInnerColor: '#ffb6cc',
      accentColor: '#f26597',
    },
  ],
  wishes: [
    {
      id: 'happiness',
      title: 'Happiness',
      subtitle: 'Wish 1',
      message: 'May your life always be filled with laughter, happiness, and beautiful moments.',
      accentBg: '#fff0f6',
      accentBorder: '#ffb8d4',
      accentText: '#b52f66',
      motif: 'heart',
    },
    {
      id: 'dreams',
      title: 'Dreams',
      subtitle: 'Wish 2',
      message: 'May every dream hiding inside your heart find its way into reality.',
      accentBg: '#f3efff',
      accentBorder: '#c9b5ff',
      accentText: '#5e3fb3',
      motif: 'star',
    },
    {
      id: 'smiles',
      title: 'Smiles',
      subtitle: 'Wish 3',
      message: 'May you always have a reason to smile, even on the hardest days.',
      accentBg: '#fff6ee',
      accentBorder: '#ffceb0',
      accentText: '#b65424',
      motif: 'smile',
    },
    {
      id: 'success',
      title: 'Success',
      subtitle: 'Wish 4',
      message: 'May your future be brighter than all the stars in the sky.',
      accentBg: '#eef8ff',
      accentBorder: '#a8dcff',
      accentText: '#23689b',
      motif: 'crown',
    },
    {
      id: 'love',
      title: 'Love',
      subtitle: 'Wish 5',
      message: 'May you always be surrounded by genuine people who care about you.',
      accentBg: '#fff1f5',
      accentBorder: '#ffb3c9',
      accentText: '#a82c57',
      motif: 'flower',
    },
    {
      id: 'special',
      title: 'Special Wish',
      subtitle: 'Wish 6',
      message: 'You are one of a kind. Never stop being the wonderful person you are.',
      accentBg: '#f8f0ff',
      accentBorder: '#d8b4ff',
      accentText: '#6f329e',
      motif: 'cat',
    },
  ],
  mysteryBoxes: [
    {
      id: 'box-pink',
      label: 'Rose Box',
      boxColor: '#ff9cc3',
      ribbonColor: '#fff5f8',
      revealKind: 'wish',
      title: 'A Beautiful Birthday Wish',
      message: 'May this new chapter feel like your favorite cozy song—warm, bright, and full of gentle surprises.',
    },
    {
      id: 'box-lavender',
      label: 'Lavender Box',
      boxColor: '#c4b0ff',
      ribbonColor: '#ffd98a',
      revealKind: 'kitten',
      title: 'Pocket Dancing Kitten!',
      message: 'Boop! This tiny birthday kitten officially grants you unlimited giggles and soft naps all year.',
    },
    {
      id: 'box-blue',
      label: 'Sky Box',
      boxColor: '#9fdcff',
      ribbonColor: '#ff8fb8',
      revealKind: 'compliment',
      title: 'A Little Truth About You',
      message: 'You make ordinary days feel lighter just by being in them. Truly one of the brightest souls around.',
    },
  ],
  hiddenKittenMessage: 'Meow! You found me! Secret birthday coupon: infinite smiles & extra cake slices today! 🐱✨',
  catchHeartsReward: 'You just collected 5 million virtual hugs! 🤗',
  loveMeterOverflowMessage: 'ERROR! TOO MUCH CUTENESS TO MEASURE! 💗',
};
