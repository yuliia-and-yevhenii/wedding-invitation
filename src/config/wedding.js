import { spirits } from '../lib/drinks.mjs';
import pavilion from '../assets/pavilion.png';
import venuePhoto from '../assets/venue.webp';
import couple from '../assets/couple.webp';
import callas from '../assets/callas.webp';

export const wedding = {
  names: ['Юлія', 'Євгеній'],
  date: '2027-07-10',
  startTime: '14:00',
  timeZone: 'Europe/Kyiv',
  hero: {
    image: pavilion,
    alt: 'Весільний павільйон серед сосен у вечірньому світлі',
  },
  invitation: 'Запрошуємо вас розділити з нами один із найважливіших днів нашого життя. Ми будемо щасливі бачити вас поруч у цей особливий день.',
  venue: {
    image: venuePhoto,
    alt: 'Кам’яна арка з видом на сад і доріжку поміж живоплотами',
    caption: 'Ілюстративне фото локації',
    name: null,
    address: null,
    ceremony: null,
    banquet: null,
    transport: null,
    mapUrl: null,
  },
  dressCode: {
    text: 'Якщо вам буде до вподоби, доповніть свій образ одним із відтінків цієї палітри.',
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
    { title: 'Організаційні деталі', illustration: 'letter', text: null },
  ],
  chat: {
    url: null,
    text: 'Поділіться фото й відео зі свята в нашому спільному Telegram-чаті. Так усі зможуть повернутися до улюблених моментів цього дня.',
  },
  rsvp: {
    endpoint: 'https://script.google.com/macros/s/AKfycbxSQrffu_DZB13cDdjG0acv2AZud195a6h3ph37w9ui9WsvpbkT31HfiyOxW4i1j4IR/exec',
    deadline: null,
    drinks: ['Біле вино', 'Червоне вино', 'Ігристе', ...spirits, 'Без алкоголю'],
  },
  closing: {
    image: couple,
    alt: 'Пара на пікніку в літньому полі',
    caption: 'Ілюстративне фото пари',
    contacts: [],
  },
  decor: { callas },
  indexing: false,
  social: { siteUrl: null, imageUrl: null },
};
