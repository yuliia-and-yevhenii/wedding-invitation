import { drinks } from '../lib/drinks.mjs';
import gardenWide from '../assets/callas-wide.png';
import gardenCorner from '../assets/callas-phone.png';
import gardenPhone from '../assets/callas-mobile.webp';
import pavilion from '../assets/pavilion.webp';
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
    corner: gardenCorner,
    phone: gardenPhone,
    alt: 'Білі кали в золотавому світлі саду',
  },
  invitation: 'Попереду день, який ми запам’ятаємо на все життя. Запрошуємо вас розділити його з нами.',
  proposal: {
    image: proposal,
    alt: 'Євгеній освідчується Юлії на гірській дорозі',
    position: { phone: '50% 86%', desktop: '50% 86%' },
  },
  venue: {
    image: pavilion,
    position: { phone: '50% 96%', desktop: '50% 96%' },
    alt: 'Скляний павільйон SHEPIT Relax Park серед високих сосен',
    caption: 'Скляний павільйон серед сосен',
    gallery: [
      { image: path, alt: 'Доріжка між соснами в SHEPIT Relax Park', caption: 'Територія парку' },
      { image: pool, alt: 'Відкритий басейн із шезлонгами серед сосен у SHEPIT Relax Park', caption: 'Басейн серед сосен' },
    ],
    name: 'SHEPIT Relax Park',
    address: 'вул. Курортна, 9, Пісківка, Київська область',
    ceremony: { details: null, mapUrl: null },
    banquet: { details: null, mapUrl: null },
    transport: null,
    mapUrl: 'https://www.google.com/maps/dir/?api=1&destination=вул.+Курортна+9,+Пісківка,+Київська+область,+Україна',
  },
  dressCode: {
    text: 'Будемо вдячні, якщо у виборі святкового образу ви підтримаєте кольорову палітру нашого весілля. Нехай кожна деталь стане частиною особливої атмосфери цього дня.',
    satin,
    paletteAlt: 'Світло-жовтий, відтінки коричневого, ніжно-рожевий та відтінки зеленого.',
    // Номер зразка на фото атласу (зліва направо, спершу верхній ряд).
    colors: [
      { hex: '#FFE060', tile: 8, tint: true },
      { hex: '#BB8054', tile: 1 },
      { hex: '#754733', tile: 2 },
      { hex: '#41251D', tile: 3 },
      { hex: '#F3CACC', tile: 4 },
      { hex: '#777E51', tile: 5 },
      { hex: '#505629', tile: 6 },
      { hex: '#2A391C', tile: 7 },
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
    url: 'https://t.me/+aAsxoEHe0K0wODYy',
    text: 'У Telegram-чаті ми ділитимемося організаційними деталями весілля. Тут можна буде поставити запитання, поспілкуватися й обмінятися фото та відео.',
  },
  rsvp: {
    endpoint: 'https://script.google.com/macros/s/AKfycbxSQrffu_DZB13cDdjG0acv2AZud195a6h3ph37w9ui9WsvpbkT31HfiyOxW4i1j4IR/exec',
    deadline: null,
    drinks,
  },
  closing: {
    image: couple,
    alt: 'Юлія та Євгеній цілуються в сонячному лісі',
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
