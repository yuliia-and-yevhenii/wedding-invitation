import { drinks } from '../lib/drinks.mjs';
import gardenWide from '../assets/callas-wide.png';
import gardenPhone from '../assets/callas-phone.png';
import pavilion from '../assets/pavilion.png';
import glass from '../assets/shepit-glass.jpg';
import path from '../assets/shepit-path.jpg';
import couple from '../assets/couple.webp';
import callas from '../assets/callas.webp';

export const wedding = {
  names: ['Юлія', 'Євгеній'],
  date: '2027-07-10',
  startTime: '14:00',
  timeZone: 'Europe/Kyiv',
  hero: {
    image: gardenWide,
    phone: gardenPhone,
    alt: 'Білі кали в золотавому світлі саду',
  },
  invitation: 'Хочемо обійняти вас у день нашого весілля. Будемо щасливі святкувати разом!',
  venue: {
    image: pavilion,
    position: { phone: '92% 50%', desktop: '92% 50%' },
    alt: 'Освітлений весільний павільйон серед сосен',
    caption: 'Павільйон серед сосен · ілюстрація',
    gallery: [
      { image: path, alt: 'Доріжка між соснами в SHEPIT Relax Park', caption: 'Територія парку' },
      { image: glass, alt: 'Світла зала ресторану зі скляним дахом', caption: 'Скляна зала' },
    ],
    name: 'SHEPIT Relax Park',
    website: 'https://theshepit.com/',
    address: 'вул. Курортна, 9, Пісківка, Київська область',
    ceremony: { details: null, mapUrl: null },
    banquet: { details: null, mapUrl: null },
    transport: 'Близько 50 км від Києва. На території комплексу є безкоштовна парковка.',
    mapUrl: 'https://www.google.com/maps/dir/?api=1&destination=вул.+Курортна+9,+Пісківка,+Київська+область,+Україна',
  },
  dressCode: {
    text: 'Будемо раді, якщо ви оберете для свого образу один із цих відтінків.',
    isExample: true,
    colors: [
      { name: 'Шампань', hex: '#D8C9AE' },
      { name: 'Шавлія', hex: '#A4A985' },
      { name: 'Олива', hex: '#6F754C' },
      { name: 'Кава', hex: '#704D40' },
      { name: 'Хвоя', hex: '#2A4636' },
    ],
  },
  wishes: [
    { title: 'Квіти', illustration: 'flower', text: null },
    { title: 'Подарунки', illustration: 'gift', text: null },
    { title: 'Деталі', illustration: 'letter', text: null },
  ],
  chat: {
    url: null,
    text: 'Діліться фото й відео з весілля в нашому Telegram-чаті.',
  },
  rsvp: {
    endpoint: 'https://script.google.com/macros/s/AKfycbxSQrffu_DZB13cDdjG0acv2AZud195a6h3ph37w9ui9WsvpbkT31HfiyOxW4i1j4IR/exec',
    deadline: null,
    drinks,
  },
  closing: {
    image: couple,
    position: { phone: '50% 50%', desktop: '50% 50%' },
    alt: 'Пара на пікніку в літньому полі',
    caption: 'Ілюстративне фото пари',
    contacts: [],
  },
  decor: { callas },
  indexing: false,
  social: {
    siteUrl: null,
    imageUrl: 'invitation.jpg',
    imageAlt: 'Відкрита листівка з іменами Юлії та Євгенія й датою весілля серед білих кал',
  },
};
