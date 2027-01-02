// Works out what a chat visitor is asking for.
// Test it after any change: node scripts/test-chat.mjs

const GREETING = /^(hi+|hey+|hello|yo|sup|what'?s up|whats up|hola|howdy|good (morning|afternoon|evening))\b[\s,.!-]*(there|seven|cam|team|y'?all)?\b[\s,.!-]*/

// Order matters: the first match wins, so the most specific ones come first.
const RULES = [
  ['deposit', /\b(deposit|down payment|hold (my|a|the) date|secure (my|a|the) date|put down)\b/],
  ['giftcard', /\b(gift cards?|gift certificate|give .*session|gift .*(photo|shoot|session)|buy .*gift)\b/],
  ['portal', /\b(portal|my booking|booking status|check .*booking|track .*session|log ?in)\b/],
  ['turnaround', /\b(turnaround|how long .*(edit|take|get|deliver|photos)|when .*(photos|gallery|pictures|pics)|delivered?|(photos|pictures|pics) back)\b/],
  ['loyalty', /\b(loyalty|discounts?|returning client|repeat client|been before|booked before)\b/],
  ['policy', /\b(cancel(lation)?|refunds?|reschedul\w*|polic(y|ies)|rains?|weather delay)\b/],
  ['wedding', /\b(weddings?|bride|groom|ceremony|reception|marry|married)\b/],
  ['proposal', /\b(proposals?|propos(e|ing)|engagement ring)\b/],
  ['777package', /\b(777|seven seventy|signature package|all.in package)\b/],
  ['mini', /\b(minis?|quick session|(1|one).?hour)\b/],
  ['headshots', /\b(head ?shots?|linkedin|professional photos?|corporate photos?|press photos?)\b/],
  ['aerial', /\b(aerials?|drones?)\b/],
  ['prints', /\b(prints?|canvas|wall art|album)\b/],
  ['personalbranding', /\b(personal brand\w*|brand(ing)? (session|shoot|photo)\w*|content shoot|quarterly|content creator|(my|our) (business|company|website|brand)|business partner)\b/],
  ['graduation', /\b(grad|grads|graduat\w*|cap (and|&) gown|senior (year|photos?|pictures?))\b/],
  ['events', /\b(birthdays?|part(y|ies)|corporate event|events?)\b/],
  ['maternity', /\b(maternity|pregnan\w*|baby|bump|family|families|kids?|children)\b/],
  ['couples', /\b(couples?|boyfriend|girlfriend|anniversary|engaged|engagement|husband|wife|fianc\w+|my partner)\b/],
  ['fashion', /\b(fashion|editorial|lookbook|creative|concepts?|model(s|ing)?)\b/],
  ['sports', /\b(sports?|action|fitness|athletes?|gym|workout)\b/],
  ['studio', /\b(studio|noda|art house|indoors?)\b/],
  ['portrait', /\b(portraits?|lifestyle photos?)\b/],
  ['travel', /\b(travel|destination|out of town|fly)\b/],
  ['instagram', /\b(instagram|ig|insta|follow)\b/],
  ['booking', /\b(book|booking|schedule|appointment|available|availability|openings?|slots?|weekends?|saturdays?|sundays?)\b/],
  ['services', /\b(services?|packages?|offer|prices?|pricing|rates?|cost|how much|charge|affordable)\b/],
  ['location', /\b(where|located|location|address|find you|charlotte)\b/],
  ['contact', /\b(contact|e-?mail|phone|call|reach|talk|message|dm|text)\b/],
  ['about', /\b(about you|who are you|who is seven|your story|experience|background|years)\b/],
  ['gallery', /\b(gallery|portfolio|(your|past|previous|see|some) .*work|examples?|(see|show) .*(photos?|pictures?|pics|images?))\b/],
  ['booking', /\b(sessions?|shoots?)\b/],
  ['thanks', /\b(thanks?|thank you|thx|appreciate|awesome|perfect|love it)\b/],
]

export function detectIntent(input) {
  const msg = input.toLowerCase().trim()
  const rest = msg.replace(GREETING, '').trim()
  if (!rest || /^how('?s it going| are you)\W*$/.test(rest)) return 'greeting'
  const hit = RULES.find(([, pattern]) => pattern.test(rest))
  return hit ? hit[0] : 'fallback'
}
