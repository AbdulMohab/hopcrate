import { randomInt } from 'node:crypto';
import type { ObjectId, WithId } from 'mongodb';
import { getDb } from './db';
import type { AdminParcel, PublicParcel, Size, Speed, Status } from './types';

export type BookingDoc = {
  _id?: ObjectId; code: string; requestId: string; status: Status; from: string; to: string; size: Size; speed: Speed; miles: number; total: number;
  sender: { name: string; phone: string; pickup: string }; recipient: { name: string; dropoff: string }; note: string;
  steps: { status: Status; at: Date }[]; createdAt: Date;
};
export const bookings = async () => (await getDb()).collection<BookingDoc>('bookings');
export const settings = async () => (await getDb()).collection<{ _id: string; open: boolean }>('settings');
export const isOpen = async () => (await (await settings()).findOne({ _id: 'company' }))?.open ?? true;

const ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // no 0, 1, I or O, so a code is easy to read out
export const newCode = () => { const c = Array.from({ length: 10 }, () => ABC[randomInt(ABC.length)]).join(''); return `HOP-${c.slice(0, 5)}-${c.slice(5)}`; };

export const toPublic = (b: BookingDoc): PublicParcel => ({ code: b.code, status: b.status, from: b.from, to: b.to, size: b.size, speed: b.speed, miles: b.miles, total: b.total, steps: b.steps.map((s) => ({ status: s.status, at: s.at.toISOString() })), createdAt: b.createdAt.toISOString() });
export const toAdmin = (b: WithId<BookingDoc>): AdminParcel => ({ ...toPublic(b), id: b._id.toHexString(), name: b.sender.name, phone: b.sender.phone, pickup: b.sender.pickup, recipient: b.recipient.name, dropoff: b.recipient.dropoff, note: b.note });
