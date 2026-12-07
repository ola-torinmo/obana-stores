/**
 * Example content for The Obana Journal (created during the CX rebuild).
 * Every article is flagged is_demo so it is clearly marked in the admin.
 *
 * Publishing rules applied here:
 * - Health-related articles: review_type "health", review_status "pending",
 *   status "draft". Only cite NHS pages that were checked to exist.
 * - Founder article: review_type "founder", status "draft" until Jummie
 *   approves it. Uses only facts already published on the About page.
 * - Gifting articles: published (no health or founder claims).
 */

const R2 = "https://pub-84e9e3beaf054daa8c741f6d0d8b4347.r2.dev"
export const IMG = {
  bumpBox: `${R2}/warm_mama_self_care_gift_box_under_1MB-01M87B0Q6MJY42VMZQGE954MXR.jpg`,
  wrap1: `${R2}/katie-goertzen-6oAWnDGR4JY-unsplash-01KQX3BXPG7H7D6N9D0VWYA59C.jpg`,
  wrap2: `${R2}/jess-bailey-oE99v6kcxV4-unsplash-01KQX3YN58BHBPJVJWKAPD9XPX.jpg`,
  wrap3: `${R2}/erica-marsland-huynh-XySgvSFnskk-unsplash%20(1)-01KQX4BNCHJJHNWFFS6KVF7Q0G.jpg`,
  wrap4: `${R2}/shubham-dhage-ID1hMTDmyBw-unsplash%20(1)-01KQX4QYKMAFY4BYSTB3EKCDD8.jpg`,
  feedingBag: `${R2}/IMG_8472-01KPGY63S7CTZAWCMB07XWZN3J.jpg`,
  therapyPad: `${R2}/IMG_8481-01KPGYA3H6VHGAF9QR1HKNYPMN.jpg`,
  babyBlanket: `${R2}/bb-01KPGXCVC3WC38JN7DW42Y29T2.jpg`,
  nappyCaddy: `${R2}/IMG_8470-01KPGXWQF86WF9PMYWPX3M5R68.jpg`,
  founder: "/founder.png",
  hero: "/hero-bg.png",
}

const NHS = {
  bag: { title: "NHS: Pack your bag for labour", url: "https://www.nhs.uk/pregnancy/labour-and-birth/preparing-for-the-birth/pack-your-bag-for-labour/" },
  sixWeek: { title: "NHS: Your 6-week postnatal check", url: "https://www.nhs.uk/conditions/baby/support-and-services/your-6-week-postnatal-check/" },
  pnd: { title: "NHS: Postnatal depression", url: "https://www.nhs.uk/mental-health/conditions/post-natal-depression/overview/" },
  low: { title: "NHS: Feeling depressed after childbirth", url: "https://www.nhs.uk/conditions/baby/support-and-services/feeling-depressed-after-childbirth/" },
  sleep: { title: "NHS: Sleep and tiredness after having a baby", url: "https://www.nhs.uk/conditions/baby/support-and-services/sleep-and-tiredness-after-having-a-baby/" },
  feeding: { title: "NHS: Breastfeeding and bottle feeding", url: "https://www.nhs.uk/baby/breastfeeding-and-bottle-feeding/" },
}

export const CATEGORIES = [
  { handle: "pregnancy", name: "Pregnancy", description: "Comfort, practical preparation and gentle reassurance for the months before baby arrives.", shop_category_handles: ["pregnancy"], rank: 0 },
  { handle: "postpartum", name: "Postpartum", description: "Recovery, rest and real-life support for the weeks after birth.", shop_category_handles: ["postpartum"], rank: 1 },
  { handle: "baby-care", name: "Baby Care", description: "Calm, practical guidance for caring for a new baby.", shop_category_handles: ["baby"], rank: 2 },
  { handle: "motherhood-wellbeing", name: "Motherhood & Wellbeing", description: "Looking after the mum, not just the baby.", shop_category_handles: ["postpartum"], rank: 3 },
  { handle: "partners-family", name: "Partners & Family", description: "How the people around a new mum can really help.", shop_category_handles: [], rank: 4 },
  { handle: "thoughtful-gifting", name: "Thoughtful Gifting", description: "Gift ideas that are genuinely useful and feel personal.", shop_category_handles: ["gift-boxes"], rank: 5 },
  { handle: "a-note-from-jummie", name: "A Note from Jummie", description: "Words from our founder, Jummie.", shop_category_handles: [], rank: 6 },
  { handle: "the-obana-experience", name: "The Obana Experience", description: "How our gift boxes, Build a box and Grab & Go work.", shop_category_handles: ["gift-boxes"], rank: 7 },
]

export const AUTHORS = [
  { handle: "obana-team", name: "The Obana Team", role: "Editorial team", bio: "The team behind The Obana Company, writing practical, kind guides for mums-to-be, new mums and the people who love them.", avatar_url: null },
  { handle: "jummie", name: "Jummie", role: "Founder, The Obana Company", bio: "Jummie founded The Obana Company. She has a background in nursing and a Master's degree in midwifery. (Profile wording to be approved by Jummie.)", avatar_url: "/founder.png" },
]

type Seed = {
  slug: string
  title: string
  summary: string
  category: string
  author: string
  cover: string
  cover_alt: string
  status: "draft" | "published"
  featured?: boolean
  review_type: "none" | "health" | "founder"
  tags: string[]
  products: string[]
  sources?: { title: string; url: string }[]
  seo_title: string
  seo_description: string
  body: string
}

const HEALTH_NOTE =
  "\n\n> This article is general information, not medical advice. Your midwife, health visitor or GP knows your situation and is always the best person to ask. If you're worried about yourself or your baby and need help now, call NHS 111, or 999 in an emergency."

export const ARTICLES: Seed[] = [
  {
    slug: "your-hospital-bag-what-do-you-actually-need",
    title: "Your Hospital Bag: What Do You Actually Need?",
    summary: "A calm, realistic hospital bag list for you, your baby and your birth partner, plus the things people often forget.",
    category: "pregnancy",
    author: "obana-team",
    cover: IMG.feedingBag,
    cover_alt: "A grey zipped bag, packed and ready to go",
    status: "draft",
    review_type: "health",
    tags: ["hospital bag", "third trimester", "birth preparation"],
    products: ["breast-pads", "nipple-cream", "feeding-bag"],
    sources: [NHS.bag],
    seo_title: "Hospital Bag Checklist: What You Actually Need",
    seo_description: "A realistic hospital bag list for you, your baby and your birth partner, with the small comforts people often forget.",
    body: `Packing a hospital bag is one of those moments when the birth starts to feel real. For some people that's exciting. For others it brings a wave of "am I ready?". Both are completely normal.

The good news is that you don't need to pack for every possibility. You need the basics, a few comforts, and a bag that's easy to find things in when you're tired. The NHS suggests having your bag ready a few weeks before your due date, in case your baby arrives early.

## For you

Think comfort first. You may be in a hospital or birth centre for a few hours or a few days, and you'll want things that are easy to wear and easy to wash.

- **Your maternity notes**, if you have paper ones, and your phone with your maternity unit's number saved.
- **Something loose to labour in**, such as an old nightie or a big T-shirt, plus a dressing gown and slippers.
- **Two or three changes of comfortable clothes** for afterwards. Soft waistbands are your friend.
- **Maternity pads**: more than you think. Your body will bleed after birth, whatever kind of birth you have.
- **Several pairs of comfortable, high-waisted pants** that you won't mind throwing away.
- **Nursing bras or soft bras**, and **breast pads** if you plan to breastfeed or simply want them to hand.
- **Toiletries**: toothbrush, lip balm (hospitals can be very dry), hair bands, a flannel and a towel.
- **Snacks and a refillable drink bottle**, ideally with a straw so it's easy to sip lying down.

## For your baby

Babies need surprisingly little in the first day or two.

- **Two or three sleepsuits and vests** in newborn size, and perhaps one in the next size up.
- **A hat, socks or scratch mittens**, and a soft blanket.
- **Nappies and cotton wool or wipes.**
- **If you plan to bottle feed**, check with your hospital what they provide. Some ask you to bring your own formula and bottles.
- **A car seat** if you're going home by car. It's worth practising fitting it before the day.

## For your birth partner

Whoever is supporting you will need to look after themselves too, so they can look after you.

- Snacks, a drink, a phone charger and a change of clothes.
- Coins or a card for parking and vending machines.
- Something to pass the time during quieter moments.

## The little things people forget

- **A long phone charging cable.** Sockets are rarely near the bed.
- **An eye mask and earplugs.** Wards can be bright and noisy at night.
- **Your own pillow** in a coloured pillowcase, so it doesn't get mixed up with hospital ones.
- **A bag for dirty laundry.**
- **A list of who to tell, and in what order**, so your partner doesn't have to think about it.

## Keep it simple

It helps to pack in two parts: a smaller bag for labour, and a second bag for afterwards that can stay in the car or at home until you need it. Pack the things you'll need first at the top, and consider putting the baby's things in their own clearly marked bag.

If you're having a planned caesarean birth, or your circumstances are different in any way, ask your midwife whether there's anything extra you should bring. Every unit is a little different.

## In short

- Pack a few weeks before your due date.
- Comfort, maternity pads and easy clothes matter more than anything fancy.
- Your baby needs only the basics at first.
- Ask your maternity unit what they provide and what they'd like you to bring.${HEALTH_NOTE}`,
  },
  {
    slug: "everyone-asks-about-the-baby-but-how-are-you-mum",
    title: "Everyone Asks About the Baby. But How Are You, Mum?",
    summary: "After a birth, attention naturally turns to the baby. This is a gentle reminder that the mum matters too, and how to tell when it's time to ask for more help.",
    category: "motherhood-wellbeing",
    author: "obana-team",
    cover: IMG.therapyPad,
    cover_alt: "A soft, comforting self-care item laid out ready to use",
    status: "draft",
    review_type: "health",
    tags: ["postnatal wellbeing", "baby blues", "asking for help"],
    products: ["therapy-pad", "nipple-cream", "christmas-bump-box"],
    sources: [NHS.low, NHS.pnd, NHS.sixWeek],
    seo_title: "How Are You, Mum? Looking After Yourself After Birth",
    seo_description: "A gentle reminder that new mums matter too: what's common after birth, what helps, and when to ask for more support.",
    body: `When a baby arrives, the questions come quickly. How much did they weigh? Are they sleeping? Who do they look like? They're asked with love. But it's easy for the person who has just carried, birthed and is now caring for that baby to slip into the background.

So, gently: how are you?

## It's normal to feel a lot at once

The weeks after birth can bring joy, relief, exhaustion, tenderness and worry, sometimes all before lunchtime. Your body is recovering, your sleep is broken, and your days have changed shape completely.

Many new mums go through what's often called the "baby blues" in the first week or so: feeling tearful, anxious or low for no clear reason. The NHS describes this as common and usually short-lived. It tends to pass within about two weeks of the birth.

## When it might be more than the baby blues

Sometimes those feelings don't lift, or they arrive later. Postnatal depression is common, and it isn't a sign that you're not coping or not a good parent. It can affect anyone, including partners.

It's worth speaking to your midwife, health visitor or GP if you:

- feel low, hopeless or unable to enjoy anything for more than two weeks
- feel constantly anxious, irritable or overwhelmed
- find it hard to look after yourself
- feel disconnected from your baby
- have thoughts that frighten you

You don't need to wait until things feel "bad enough". Asking early is a strong thing to do, not a weak one. If you ever have thoughts of harming yourself, or feel you can't keep yourself safe, call 999 or go to A&E.

## Small things that genuinely help

None of these will fix exhaustion, but they can soften the edges of a hard day.

- **Eat something proper, often.** Keep easy snacks within reach of wherever you feed the baby.
- **Drink water.** Put a bottle by the bed and by the sofa.
- **Rest when you can**, even if it's lying down with your eyes closed rather than sleeping.
- **Say yes to help**, and be specific: "Could you hold the baby while I shower?"
- **Get outside for a few minutes** if you're able to. Fresh air and daylight can help.
- **Tell someone how you really feel.** One honest conversation can lighten the load.

## Your own check-up matters too

Around six to eight weeks after the birth, you should be offered a postnatal check with your GP. It's a check for you, not only for your baby. It's a good moment to talk about how you're feeling, physically and emotionally. Write down your questions beforehand, because it's easy to forget them on the day.

## If you're supporting a new mum

Ask about her, not just the baby, and wait for the real answer. Bring food. Do a job without being asked. Offer to hold the baby so she can sleep, shower or simply sit with a cup of tea while it's still hot.

## In short

- Feeling up and down after birth is common, and the baby blues usually pass within two weeks.
- If low feelings last longer, or worry you, talk to your midwife, health visitor or GP.
- Rest, food, water and honest conversations all help.
- You matter too. You always did.${HEALTH_NOTE}`,
  },
  {
    slug: "five-thoughtful-gifts-for-a-new-mum",
    title: "Five Thoughtful Gifts for a New Mum",
    summary: "Gifts that say \"I'm thinking of you\" to the mum herself, not only the baby. Practical, kind ideas for every budget.",
    category: "thoughtful-gifting",
    author: "obana-team",
    cover: IMG.bumpBox,
    cover_alt: "A gift box with hot chocolate, a mug, cosy socks and self-care treats",
    status: "published",
    featured: true,
    review_type: "none",
    tags: ["new mum gifts", "gift ideas", "postpartum"],
    products: ["therapy-pad", "photo-frame", "feeding-bag", "christmas-bump-box"],
    seo_title: "Five Thoughtful Gifts for a New Mum | The Obana Journal",
    seo_description: "Thoughtful, practical gift ideas for a new mum herself, not just the baby, at every budget.",
    body: `When a friend, sister or partner has a baby, it's natural to reach for tiny clothes and soft toys. They're lovely, and the baby will probably receive plenty. A gift for the mum herself can mean even more. It says: I see you, and I know this is a big moment for you too.

Here are five ideas that are thoughtful without being complicated.

## 1. Something that makes rest a little easier

The first weeks are tiring in a way that's hard to describe until you're in it. Anything that makes resting more comfortable is a kind gift: a soft blanket for the sofa, cosy socks, or a warm or cool pad for aching moments. The best rest gifts are the ones she can use with one hand while holding a baby in the other.

## 2. A way to keep the essentials together

New mums carry a lot: nappies, wipes, muslins, a drink, a snack, a phone, and often a breast pump or bottles. A well-organised bag or a nappy caddy that moves from room to room saves a surprising number of trips up and down the stairs. It's a practical gift that gets used every single day.

## 3. A keepsake for the memories

The days are long but the weeks go quickly. A photo frame for that first family picture, or a small memory book, gives her a way to hold on to moments she might otherwise be too tired to record. Add a note with the date and a few words about the day you first met the baby.

## 4. A box of small comforts, put together for her

A gift box takes the guesswork out of choosing. A good one feels personal and covers several needs at once: something warming, something soothing, something just for her. You can choose a ready-made box, or build your own and choose each item yourself. Both work. It depends on how much time you have and how well you know what she'd like.

## 5. Your time, in writing

Some of the most valued gifts cost nothing. Write a card with a specific promise: "I'll bring dinner on Thursday", "I'll walk the baby for an hour on Saturday so you can sleep", "I'll do a supermarket run whenever you message me". Specific offers are easier to accept than "let me know if you need anything".

## A few gentle tips

- **Ask before visiting**, and keep visits short unless you're invited to stay.
- **Avoid gifts that come with pressure**, such as "bounce back" products or anything that comments on her body.
- **Think about her feeding choices.** Every family's feeding journey is different, so if you're unsure, choose something that's useful whatever she decides.
- **Include a note.** A few honest, warm words are often the part people keep.

## In short

The best gifts for a new mum make her days a little easier, give her a moment that's just for her, or show that someone has thought about her specifically. You don't need to spend a lot. You need to think about her.`,
  },
  {
    slug: "how-partners-can-support-her-after-childbirth",
    title: "How Partners Can Support Her After Childbirth",
    summary: "Practical, everyday ways a partner can help in the weeks after a birth, and how to look after yourself too.",
    category: "partners-family",
    author: "obana-team",
    cover: IMG.nappyCaddy,
    cover_alt: "A woven nappy caddy organised with baby essentials",
    status: "draft",
    review_type: "health",
    tags: ["partners", "postnatal support", "family"],
    products: ["nappy-caddy", "feeding-bag", "therapy-pad"],
    sources: [NHS.low, NHS.pnd, NHS.sleep],
    seo_title: "How Partners Can Help After a Baby Is Born",
    seo_description: "Practical ways partners can support a new mum after birth, spot when she needs more help, and look after themselves.",
    body: `If you're the partner of someone who has just given birth, you might feel useful one minute and a bit lost the next. That's normal. You don't need to know everything. You need to show up, keep paying attention, and take things off her plate.

This guide is written with partners in mind, but it applies to anyone closely supporting a new mum: a parent, a sibling or a close friend. Families come in many shapes, and support can too.

## In the first days

- **Be the gatekeeper.** Manage visitors and messages so she can rest. It's fine to say "not this week".
- **Keep her fed and watered.** Bring a drink every time she sits down to feed or settle the baby.
- **Learn the baby care jobs** you can do: nappy changes, winding, bathing, settling, dressing. Confidence comes with practice.
- **Notice what needs doing and do it.** Laundry, washing up and bins don't need a request.

## Feeding: support, don't steer

However your family chooses to feed your baby, your role is support. That might mean bringing water and snacks, handling night-time nappy changes, washing and sterilising bottles, or simply keeping her company during a long feed. If feeding is hard, encourage her to speak to the midwife, health visitor or a feeding specialist, and go with her if she'd like you there.

## Sharing the nights

Broken sleep affects everyone. The NHS suggests sleeping when your baby sleeps where you can, and accepting help. Talk together about a plan that works for your family. That could mean taking turns, or one of you taking the early-morning shift so the other gets a longer stretch of sleep.

## Watching for signs she needs more help

It's common for a new mum to feel tearful and up and down in the first week or two. If low mood, anxiety or a feeling of not coping lasts longer than about two weeks, or seems to be getting worse, gently encourage her to talk to her midwife, health visitor or GP. Offer to make the call or go with her.

Get help urgently, by calling 999 or going to A&E, if she talks about harming herself or the baby, or seems confused or very unlike herself.

## Looking after yourself

Partners can struggle too. The NHS notes that partners can also experience depression after a baby arrives. If you're feeling low, anxious or overwhelmed, talk to your GP. Looking after yourself isn't selfish. It means you can keep supporting your family.

## Small things that make a big difference

- Ask "how are you?" and wait for the real answer.
- Tell her she's doing well, and mean it.
- Take the baby out for a short walk so she can have the house to herself.
- Write down the questions you both have for midwife or health visitor appointments.
- Protect time for both of you to rest, even if it's only an hour.

## In short

- Take jobs off her list without being asked.
- Support her feeding choices, whatever they are.
- Share the nights in a way that works for you both.
- Know the signs that she, or you, may need more help, and act on them early.${HEALTH_NOTE}`,
  },
  {
    slug: "how-to-create-the-perfect-personalised-gift-box",
    title: "How to Create the Perfect Personalised Gift Box",
    summary: "A simple way to build a gift box that feels personal: start with the person, choose a mix of useful and comforting things, and finish with a note.",
    category: "the-obana-experience",
    author: "obana-team",
    cover: IMG.wrap2,
    cover_alt: "A beautifully wrapped gift box with ribbon",
    status: "published",
    review_type: "none",
    tags: ["build a box", "personalised gifts", "gift box"],
    products: ["baby-blanket", "photo-frame", "nipple-cream", "storage-bags"],
    seo_title: "How to Build a Personalised Gift Box | The Obana Journal",
    seo_description: "A simple, step-by-step way to build a personalised gift box for a mum-to-be, new mum or new baby that feels truly thoughtful.",
    body: `A personalised gift box is a lovely way to show someone you've thought about them, not just about the occasion. It doesn't need to be expensive or elaborate. It needs to feel like it was chosen for her.

Here's a simple way to put one together.

## Start with the person, not the products

Before you choose anything, think about who you're giving to and where she is right now.

- **Is she expecting?** Comfort and gentle preparation are often welcome.
- **Has she just had her baby?** Rest, recovery and everyday practicality matter most.
- **Is the gift really for the baby?** Soft, useful things are better than lots of tiny outfits she'll only wear once.
- **What do you know about her?** A favourite colour, a love of tea, a tendency to forget to look after herself.

Write one sentence that describes what you'd like the gift to say. For example: "I want her to feel looked after", or "I want this to make the first weeks easier". Use it to guide every choice.

## Choose a balance

The boxes that feel most thoughtful usually mix three kinds of things:

1. **Something useful** that solves a real, everyday problem.
2. **Something comforting** that's just for her.
3. **Something lasting**, like a keepsake for the memories.

Four to seven items is plenty. A smaller box of well-chosen things feels more personal than a big box of random ones.

## Think about practicality

- **Keep it easy to use.** One-handed, easy to open and easy to clean are all good signs.
- **Avoid anything with a "should".** Gifts that suggest she ought to look or feel a certain way can land badly.
- **Don't assume.** Feeding choices, birth experiences and family set-ups all vary. If you're unsure, choose things that are useful for everyone.

## Choose the wrapping

Presentation matters more than it might seem. Opening a beautifully wrapped box is part of the gift. Choose packaging that suits her style: calm and natural, bright and cheerful, or simple and elegant.

## Finish with a note

The note is often the part people keep. It doesn't need to be long. Try:

- what you admire about her
- a memory you share
- a specific offer of help ("I'll bring dinner on Tuesday")
- a simple "thinking of you, always"

## How Build a box works at Obana

With our Build a box, you choose each item yourself, pick the wrapping and add your personal note. Everything is gathered into one box, and your note travels with your order so it reaches her with the gift. You'll see the full price, including wrapping, before you add it to your basket.

If you'd rather not choose every item, our Grab & Go gift boxes are ready-made, and you can still add a personal message.

## In short

- Start with who she is and what you want the gift to say.
- Mix something useful, something comforting and something lasting.
- Keep it practical and pressure-free.
- Finish with a short, honest note.`,
  },
  {
    slug: "why-i-created-the-obana-company",
    title: "Why I Created The Obana Company",
    summary: "Jummie on why she started Obana: the gap she saw between what helps new families and what's easy to find.",
    category: "a-note-from-jummie",
    author: "jummie",
    cover: IMG.founder,
    cover_alt: "Jummie, founder of The Obana Company",
    status: "draft",
    review_type: "founder",
    tags: ["founder", "our story"],
    products: ["christmas-bump-box"],
    seo_title: "Why I Created The Obana Company: A Note from Jummie",
    seo_description: "Our founder Jummie, a nurse with a Master's in midwifery, on why she started The Obana Company.",
    body: `> **Draft for Jummie to review and rewrite in her own words.** This draft uses only facts already published on our About page. Please add, change or remove anything, and add personal memories only you can share. It won't be published until you approve it.

Before Obana, my working life was in nursing and midwifery. I trained as a nurse and went on to complete a Master's degree in midwifery, and the time I spent working as a midwife shaped everything about this company.

## What I saw

Working alongside families, I saw how much the right things can help. Something as simple as a comfortable, well-chosen essential could make the move into parenthood a little gentler. I also saw the opposite: how the wrong products, or too many confusing choices, could add stress to a time that is already overwhelming.

What struck me most was the gap. There was a gap between what healthcare professionals know helps, and what's actually easy for parents to find in a clear, calm and accessible way. Families were left to work it out alone, often while exhausted.

## Why Obana exists

Obana grew from a simple belief: mothers and babies deserve better. Better products, better support, and a better experience that understands what this stage of life is really like.

That's why we focus on:

- **choosing carefully**, so you don't have to sift through endless options
- **thinking about the mum, not just the baby**, because she's going through something enormous too
- **making gifting easier**, for the friends, partners and family who want to help but don't always know how

## What we hope you feel

We want Obana to feel like a calm, kind place in a busy time. Whether you're expecting, recovering, caring for a new baby, or choosing a gift for someone you love, we hope you leave feeling a little more supported and a little less alone.

*[Jummie: please add a personal closing line here, in your own words.]*`,
  },
  {
    slug: "preparing-for-your-first-weeks-of-motherhood",
    title: "Preparing for Your First Weeks of Motherhood",
    summary: "What the first weeks after birth can be like, and simple ways to prepare your home, your support and your expectations.",
    category: "postpartum",
    author: "obana-team",
    cover: IMG.hero,
    cover_alt: "A newborn baby resting peacefully",
    status: "draft",
    review_type: "health",
    tags: ["fourth trimester", "postpartum preparation", "new mum"],
    products: ["nappy-caddy", "therapy-pad", "feeding-bag", "breast-pads"],
    sources: [NHS.sixWeek, NHS.sleep, NHS.feeding, NHS.low],
    seo_title: "Preparing for Your First Weeks After Birth",
    seo_description: "What the first weeks with a new baby can be like, and simple ways to prepare your home, your support and yourself.",
    body: `So much of pregnancy is about preparing for the birth. It's easy to spend less time thinking about what comes next: the first weeks at home, when you're recovering, learning to care for a new baby, and getting very little sleep.

A little preparation now can make those weeks gentler. Here's where to start.

## Set realistic expectations

The first weeks are rarely tidy. Feeds can be frequent, sleep comes in short stretches, and your body is healing. Some days will feel wonderful and some will feel hard. Both are normal. Try to measure a good day by "we're fed, warm and resting", not by how much you got done.

## Prepare your space

- **Set up "stations"** where you'll spend most of your time, such as a spot on the sofa and one by the bed. Keep water, snacks, muslins, a phone charger, nappies and wipes within reach.
- **Batch cook or stock the freezer** with easy meals, if you're able to.
- **Keep recovery supplies somewhere easy to reach**, including plenty of maternity pads.
- **Make the nappy change easy** with everything gathered in one caddy you can carry from room to room.

## Prepare your support

Think about who can help, and how. Be specific now, because it's harder to ask when you're tired.

- Who can bring meals, walk the dog or do a supermarket run?
- Who will manage visitors and messages?
- Who can you call when you need to talk?

If you don't have family nearby, that's very common. Your midwife and health visitor can tell you about local support and parent groups.

## Feeding: make a plan, and hold it lightly

However you're planning to feed your baby, it helps to know where to get support before you need it. The NHS has clear information on breastfeeding, bottle feeding and combination feeding. Your midwife and health visitor can help too. Things don't always go to plan, and changing course is not failing. A fed baby and a supported mum are what matter.

## Rest, as much as you can

The NHS suggests resting when your baby sleeps where possible, and accepting offers of help. Housework can wait. If tiredness feels overwhelming, or you're too exhausted to function safely, talk to your health visitor or GP.

## Know who's looking after you

In the early days, a midwife will usually check on you and your baby, and then a health visitor will take over. Around six to eight weeks after the birth, you should be offered a postnatal check with your GP. It's a check for you, so use it to talk about how you're recovering and how you're feeling.

## Watch your mood, kindly

Feeling tearful or anxious in the first week or two is common and usually passes. If low feelings last longer than about two weeks, or you're worried about how you're feeling, talk to your midwife, health visitor or GP. Asking for help early is a good thing to do.

## In short

- Expect the first weeks to be about recovery, feeding and rest.
- Set up your space and your support before the birth.
- Know where to get feeding help, and be kind to yourself if plans change.
- Use your 6-week check, and speak up early if your mood worries you.${HEALTH_NOTE}`,
  },
  {
    slug: "thoughtful-baby-shower-gifts-for-every-budget",
    title: "Thoughtful Baby Shower Gifts for Every Budget",
    summary: "Baby shower gift ideas that are genuinely useful, from small touches under £10 to gifts to share with friends.",
    category: "thoughtful-gifting",
    author: "obana-team",
    cover: IMG.babyBlanket,
    cover_alt: "A soft baby blanket with a sweet bear pattern",
    status: "published",
    review_type: "none",
    tags: ["baby shower", "gift ideas", "budget gifts"],
    products: ["baby-brush-set", "baby-blanket", "storage-bags", "photo-frame", "feeding-bag"],
    seo_title: "Baby Shower Gift Ideas for Every Budget | The Obana Journal",
    seo_description: "Thoughtful, genuinely useful baby shower gifts at every budget, plus tips for gifts that parents actually use.",
    body: `Baby showers are a joyful chance to celebrate someone before their baby arrives. They can also leave guests wondering what to bring. Will she already have it? Is it useful? Does it need to be expensive?

The truth is that the most appreciated gifts are often the simplest: useful, well made and chosen with care. Here are ideas for every budget.

## Small and thoughtful: under £10

A small gift can still feel special, especially with a handwritten note.

- **A baby comb and brush set.** Gentle, useful from the start and a lovely keepsake.
- **A soft baby blanket.** You can never have too many for the pram, the car seat or the floor.
- **Practical feeding extras**, such as storage bags. They're the sort of thing parents don't always think to buy themselves.

**Tip:** Pair a small gift with a voucher for your time, like "One evening of babysitting" or "One home-cooked dinner".

## A little more: £10 to £30

- **A keepsake photo frame** for the first family picture.
- **A practical bag** that keeps feeding or changing essentials organised.
- **Comfort items for the parent-to-be**, not just the baby. These are often the most remembered.

## Going together: £30 and above

If a few friends want to club together, consider:

- **a ready-made gift box** that covers several needs at once
- **a box you build together**, with each person choosing an item and writing a line in the card

Group gifts mean the parents receive something more substantial, rather than several small things they may not need.

## What parents often say they're grateful for

- Things for **the parent, not only the baby**.
- **Practical items** that make everyday tasks easier.
- **Bigger sizes of clothes**, such as 3–6 or 6–12 months, because babies outgrow newborn clothes very quickly.
- **No-pressure gifts.** Nothing that suggests how they "should" parent.

## A few things to check

- **Is there a gift list?** If so, it's there to help, so it's fine to use it.
- **Avoid making assumptions** about feeding, sleeping arrangements or parenting style. Families make different choices.
- **Keep the receipt** where possible, or choose something easy to exchange.

## Gifts that last beyond the first weeks

Newborn days pass quickly, so it's worth thinking a little further ahead. A blanket that works in the pram now and as a play mat later, a frame for photos that will keep being added to, or a bag that's just as handy at six months as at six weeks all stay useful long after the shower. If you're giving clothes, choose a larger size and a season that matches when the baby will actually fit them.

## Wrapping without the waste

Presentation adds to the moment, but it doesn't need to be extravagant. A reusable box, a fabric wrap or a simple ribbon looks lovely and can be kept and used again, which tired new parents tend to appreciate more than a pile of paper to clear away.

## Make it personal

Whatever you spend, a short note makes it feel thoughtful. Share something you're looking forward to for them, or a memory you have together. Many parents keep these cards for years.

## In short

- You don't need to spend a lot to give something meaningful.
- Useful and well-chosen beats big and random.
- Remember the parent-to-be as well as the baby.
- A personal note is the finishing touch.`,
  },
  {
    slug: "grab-and-go-finding-the-right-gift-without-the-stress",
    title: "Grab & Go: Finding the Right Gift Without the Stress",
    summary: "Short on time or not sure what to choose? Here's how our ready-made Grab & Go gift boxes take the stress out of gifting.",
    category: "the-obana-experience",
    author: "obana-team",
    cover: IMG.bumpBox,
    cover_alt: "A ready-made Grab & Go gift box with festive treats",
    status: "published",
    review_type: "none",
    tags: ["grab and go", "gift boxes", "last-minute gifts"],
    products: ["christmas-bump-box"],
    seo_title: "Grab & Go Gift Boxes: Thoughtful Gifts Without the Stress",
    seo_description: "How our ready-made Grab & Go gift boxes help you choose a thoughtful gift for a mum-to-be or new mum quickly and easily.",
    body: `Sometimes you know exactly what to buy. Often you don't. You want the gift to feel thoughtful, but you're short on time, unsure what she already has, or simply not confident choosing for someone in a stage of life you haven't been through yourself.

That's exactly why we created Grab & Go.

## What is a Grab & Go gift box?

A Grab & Go gift box is a ready-made gift that's been put together for you. Each one is designed around a particular moment, such as pregnancy or the festive season, and filled with items that work well together. You don't need to choose the contents, match the wrapping or worry about whether it all fits. Choose your box, add a personal message, and we'll take it from there.

## Grab & Go or Build a box?

Both are lovely. They suit different situations.

**Choose Grab & Go if:**

- you're short on time
- you'd like someone else to do the choosing
- you want a gift that's already balanced and beautifully presented

**Choose Build a box if:**

- you know her well and want to pick each item yourself
- you have particular likes or needs in mind
- you enjoy putting a gift together

## How to choose the right box

Start with three questions:

1. **Who is it for?** A mum-to-be, a new mum or the baby?
2. **What's the moment?** Pregnancy, a new arrival, a baby shower or a festive gift?
3. **What's your budget?** Every box shows its full price and what's inside, so you can compare easily.

If you're still not sure, our Gift Finder asks these questions for you and suggests boxes and items that suit your answers and your budget.

## When you can't be there in person

Many of us live a long way from the people we love. If you can't visit, a gift that arrives at her door can say a great deal. Choose a box, add your message, and enter her address as the delivery address at checkout. It's also a thoughtful option when she isn't ready for visitors yet, which is very common in the first weeks.

## When timing matters

Gifts often have a moment attached: a baby shower date, a due date, Christmas. If timing matters, order with a little room to spare and check the delivery information before you pay. If you're not sure whether a box will arrive in time, message us before ordering and we'll do our best to help.

## Make it personal

A ready-made gift can still feel personal. Add a gift message when you add the box to your basket. It's saved with your order so it reaches her with the gift. A few warm words are often the part she'll remember most.

## Before you order

- **Check what's inside.** Each box lists its contents, so you can make sure it suits her.
- **Check delivery details** on the product page and at checkout, especially around busy times like Christmas.
- **Check the price at checkout.** You'll see delivery costs and the full total before you pay.

## In short

- Grab & Go boxes are ready-made, thoughtfully put together and ready to give.
- Build a box is there when you'd like to choose every item yourself.
- Use the Gift Finder if you're unsure.
- Always add a personal message. It makes any gift feel like yours.`,
  },
  {
    slug: "small-moments-of-self-care-for-busy-mums",
    title: "Small Moments of Self-Care for Busy Mums",
    summary: "Realistic self-care for when you have very little time: tiny moments that can help you feel a bit more like yourself.",
    category: "motherhood-wellbeing",
    author: "obana-team",
    cover: IMG.wrap1,
    cover_alt: "A calm moment with a warm drink and a soft blanket",
    status: "draft",
    review_type: "health",
    tags: ["self-care", "wellbeing", "busy mums"],
    products: ["therapy-pad", "christmas-bump-box", "photo-frame"],
    sources: [NHS.sleep, NHS.low, NHS.pnd],
    seo_title: "Small, Realistic Self-Care Ideas for Busy Mums",
    seo_description: "Realistic self-care for busy mums: tiny moments that help you feel more like yourself, and when to ask for more support.",
    body: `Self-care advice can sometimes feel like it was written for someone with far more free time than you. Long baths, a full night's sleep and an hour to yourself can feel impossible when you're caring for a baby or small children.

So this isn't a list of things you "should" do. It's a collection of small moments, most taking five minutes or less, that might help you feel a little more like yourself. Take what's useful and leave the rest.

## Moments that take a minute

- **Drink a glass of water**, slowly, sitting down.
- **Step outside** or open a window and take a few deep breaths of fresh air.
- **Stretch your neck and shoulders**, which often tense up during feeds and carrying.
- **Put on something that feels nice**, like clean, soft clothes or a favourite jumper.
- **Send one message to a friend** that isn't about the baby.

## Moments that take five minutes

- **Have a hot drink while it's still hot.** Ask someone to hold the baby, or wait until the baby is safely settled.
- **Eat something nourishing**, ideally sitting down rather than standing at the counter.
- **Listen to a song you love**, or a few minutes of a podcast.
- **Write down three small things** that went okay today. They really can be small.
- **Wash your face and moisturise.** It's simple, but it can feel like a reset.

## Moments that need a little help

Some kinds of care need someone else to make space for you, and that's okay.

- **A nap or a lie-down** while someone else watches the baby.
- **A shower or bath** without listening out for crying.
- **A short walk on your own**, even around the block.
- **An hour with a friend**, with or without the baby.

Try asking for these specifically: "Could you take the baby for 30 minutes on Saturday so I can sleep?" Specific requests are easier for people to say yes to.

## Be gentle about sleep

Broken sleep is one of the hardest parts of early parenthood. The NHS suggests resting when your baby sleeps where possible, and accepting help from others. Even lying down with your eyes closed can help.

## When self-care isn't enough

Small moments can help on hard days, but they're not a substitute for support when you need it. If you've felt low, anxious or unlike yourself for more than about two weeks, or you're struggling to cope, please talk to your health visitor or GP. You deserve support, and asking for it is a strong thing to do. If you're having thoughts of harming yourself, call 999 or go to A&E.

## In short

- Self-care can be tiny and still matter.
- Ask for specific help so you can rest.
- Be kind to yourself about sleep and everything else.
- If you're struggling, reach out. Self-care is not a replacement for support.${HEALTH_NOTE}`,
  },
]
