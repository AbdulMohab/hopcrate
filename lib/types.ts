export type Speed = 'rush' | 'today' | 'morning';
export type Size = 's' | 'm' | 'l' | 'xl';
export type Status = 'booked' | 'collected' | 'onway' | 'delivered' | 'cancelled';
export type Step = { status: Status; at: string };

/** What anyone holding the tracking code may see. No names, phones or street addresses. */
export type PublicParcel = { code: string; status: Status; from: string; to: string; size: Size; speed: Speed; miles: number; total: number; steps: Step[]; createdAt: string };
/** What the admin page sees. */
export type AdminParcel = PublicParcel & { id: string; name: string; phone: string; pickup: string; recipient: string; dropoff: string; note: string };
export type MessageKind = 'contact' | 'business' | 'courier' | 'claim';
export type Message = { id: string; kind: MessageKind; name: string; email: string; company: string; detail: string; text: string; handled: boolean; createdAt: string };
