/* =====================================================================
   MEDIA: every photo and sound in the deck.
   Drop photos into media/ and sounds into records/ with exactly these names.
   Any photo not listed here is looked up as media/<key>.jpg (all the food and city photos).
   A missing file just shows a placeholder, so you can add them one by one.
   To use another name or format (.png, .webp, .m4a…), change it here.
   ===================================================================== */
window.MEDIA = {
  photo: {
    // who am I (5 to 7: Nicolás Ramírez, @jnramirezgiraldo)
    manizales1: 'media/manizales-1.jpg', manizales2: 'media/manizales-2.jpg',
    manizales3: 'media/manizales-3.jpg', manizales4: 'media/manizales-4.jpg',
    manizales5: 'media/manizales-5.jpg', manizales6: 'media/manizales-6.jpg', manizales7: 'media/manizales-7.jpg',
    // geography: relief map (Servicio Geológico Colombiano)
    relief: 'media/relieve.jpg',
    // postcards
    sierra: 'media/place-sierra-nevada.jpg', ruiz: 'media/place-nevado-del-ruiz.jpg',
    tatacoa: 'media/place-tatacoa.jpg', lajas: 'media/place-las-lajas.jpg',
    pacific: 'media/place-pacific-coast.jpg', cano: 'media/place-cano-cristales.jpg',
    amazon: 'media/place-amazon.jpg', sanandres: 'media/place-san-andres.jpg',
    // music slides: the land and the dance of each region
    'region-caribe': 'media/town-mompox.jpg', 'dress-caribe': 'media/dress-caribe.jpg',
    'region-pacifico': 'media/region-pacifico.jpg', 'dress-pacifico': 'media/dress-pacifico.jpg',
    'region-andes': 'media/region-andes.jpg', 'dress-andes': 'media/dress-andes.jpg',
    'region-llanos': 'media/region-llanos.jpg', 'dress-llanos': 'media/dress-llanos.jpg',
    'region-amazonia': 'media/region-amazonia.jpg', 'dress-amazonia': 'media/dress-amazonia.jpg',
    'region-islas': 'media/region-islas.jpg', 'dress-islas': 'media/dress-islas.jpg',
    // guess the sound
    accordion: 'media/inst-accordion.jpg', guacharaca: 'media/inst-guacharaca.jpg', marimba: 'media/inst-marimba.jpg',
    cununo: 'media/inst-cununo.jpg', tiple: 'media/inst-tiple.jpg',
    // December
    navidad1: 'media/navidad-1.jpg',
    navidad2: 'media/navidad-2.jpg', navidad3: 'media/navidad-3.jpg', navidad4: 'media/navidad-4.jpg',
    navidad5: 'media/navidad-5.jpg', navidad6: 'media/navidad-6.jpg',
  },
  audio: {
    intro: 'records/intro-sample.mp3',   // first slide: starts when the deck opens, fades on slide 2
    outro: 'records/outro-sample.mp3',   // last slide: starts when it comes on, fades if you go back
    caribe: 'records/music-caribe.mp3', pacifico: 'records/music-pacifico.mp3', andes: 'records/music-andes.mp3',
    llanos: 'records/music-llanos.mp3', amazonia: 'records/music-amazonia.mp3', islas: 'records/music-insular.mp3',
    accordion: 'records/sound-accordion.mp3', guacharaca: 'records/sound-guacharaca.mp3', marimba: 'records/sound-marimba.mp3',
    cununo: 'records/sound-cununo.mp3', tiple: 'records/sound-tiple.mp3',
    decembrina: 'records/music-decembrina.mp3',
  },
  // Text beside each play button. The game sounds have none, so they do not give the answer away.
  audioLabel: {
    caribe: 'La puya rebelde', pacifico: 'La guayabita', andes: 'Flor de romero',
    llanos: 'Zumba que zumba', amazonia: 'Sounds of the Amazon', islas: 'Rub a Dub', decembrina: 'Los sabanales',
  },
};
