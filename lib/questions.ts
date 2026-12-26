export type QA = [question: string, answer: string];
export const GROUPS: { id: string; name: string; list: QA[] }[] = [
  { id: 'sending', name: 'Sending', list: [
    ['How soon will you collect?', 'Rush and same-day parcels are collected within the hour during opening times. Next-morning parcels are collected by 8 pm.'],
    ['Do I need my own box?', 'No. Tell us the size and the courier brings a box, tape and a label at no extra cost.'],
    ['Can I print the label myself?', 'Yes. Open your parcel on the tracking page and choose Print label. It is ready as soon as you book.'],
    ['Can I cancel?', 'Yes, at no cost, until the courier has collected the parcel. Open the tracking page, choose Change or cancel, and confirm with the last 4 digits of your phone number.'],
  ] },
  { id: 'tracking', name: 'Tracking', list: [
    ['How do I follow my parcel?', 'You get a code when you book. Type it on the tracking page, or share the page with the person waiting.'],
    ['How exact is the position?', 'It is an estimate, worked out from the time the courier set off and the length of the trip.'],
    ['What if nobody is home?', 'The courier calls the number on the booking. If nobody answers, the parcel comes back to the depot and we bring it again the next morning.'],
    ['Can I leave a note for the courier?', 'Yes. Add one when you book, or change it on the tracking page until the parcel is delivered.'],
  ] },
  { id: 'prices', name: 'Prices', list: [
    ['How is the price worked out?', 'A starting price for the speed, plus the miles, plus the size. You see the total before you book, and it does not change afterwards.'],
    ['Are there extra charges?', 'No. The box, tape, label and tracking are part of the price.'],
    ['Is there a better rate for regular parcels?', 'Yes. Business accounts get one monthly bill and rates that drop with volume.'],
  ] },
];
export const pick = (...ids: [string, number][]): QA[] => ids.map(([g, n]) => GROUPS.find((x) => x.id === g)!.list[n]);
