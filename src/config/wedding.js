import { drinks } from '../lib/drinks.mjs';
import gardenWide from '../assets/callas-wide.png';
import gardenPhone from '../assets/callas-phone.png';
import pavilion from '../assets/pavilion.png';
import pool from '../assets/shepit-pool.jpg';
import path from '../assets/shepit-path.jpg';
import proposal from '../assets/proposal.webp';
import couple from '../assets/couple.webp';
import satin from '../assets/dress/satin.webp';
import women from '../assets/dress/women.webp';
import men from '../assets/dress/men.webp';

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
  proposal: {
    image: proposal,
    alt: 'Євгеній освідчується Юлії на гірській дорозі',
    position: { phone: '50% 86%', desktop: '50% 86%' },
  },
  venue: {
    image: pavilion,
    position: { phone: '92% 50%', desktop: '92% 50%' },
    alt: 'Освітлений весільний павільйон серед сосен',
    caption: 'Павільйон серед сосен · ілюстрація',
    gallery: [
      { image: path, alt: 'Доріжка між соснами в SHEPIT Relax Park', caption: 'Територія парку' },
      { image: pool, alt: 'Відкритий басейн із шезлонгами серед сосен у SHEPIT Relax Park', caption: 'Басейн серед сосен' },
    ],
    name: 'SHEPIT Relax Park',
    address: 'вул. Курортна, 9, Пісківка, Київська область',
    ceremony: { details: null, mapUrl: null },
    banquet: { details: null, mapUrl: null },
    transport: 'Близько 50 км від Києва. На території комплексу є безкоштовна парковка.',
    mapUrl: 'https://www.google.com/maps/dir/?api=1&destination=вул.+Курортна+9,+Пісківка,+Київська+область,+Україна',
  },
  dressCode: {
    text: 'Будемо раді бачити вас у кольорах нашого весілля. Обирайте відтінки, які вам до душі.',
    satin,
    paletteAlt: 'Відтінки коричневого й зеленого від світліших до темніших, ніжно-рожевий і світло-жовтий.',
    // Номер зразка на фото атласу (зліва направо, спершу верхній ряд).
    colors: [
      { hex: '#BB8054', tile: 1 },
      { hex: '#754733', tile: 2 },
      { hex: '#41251D', tile: 3 },
      { hex: '#F3CACC', tile: 4 },
      { hex: '#777E51', tile: 5 },
      { hex: '#505629', tile: 6 },
      { hex: '#2A391C', tile: 7 },
      { hex: '#F9E5A8', tile: 8 },
    ],
    collections: [
      { image: women, alt: 'Вісім жіночих образів' },
      { image: men, alt: 'Вісім чоловічих образів' },
    ],
  },
  wishes: [
    'Замість квітів будемо раді пляшечці чогось смачного.',
    'Одного затишного вечора ми відкоркуємо її, переглянемо весільні фото й піднімемо келихи за вас!',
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
    position: { phone: '50% 88%', desktop: '50% 65%' },
    alt: 'Юлія та Євгеній на тлі моря й прибережного містечка',
    caption: null,
    contacts: [],
  },
  indexing: false,
  social: {
    siteUrl: null,
    imageUrl: 'invitation.jpg',
    imageAlt: 'Відкрита листівка з іменами Юлії та Євгенія й датою весілля серед білих кал',
  },
};
