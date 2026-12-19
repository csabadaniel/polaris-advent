// Every player-facing label of the engine, in one place for proofreading.
// Story, riddles and hints are not here: they ship encrypted (scenes/game.json).

export const UI = {
  subtitle: 'Advent',
  tagline: 'Szigorúan titkos küldetés.',
  codeLabel: 'Hozzáférési kód',
  codePlaceholder: 'XXXX-XXXX-XXXX-XXXX',
  codeHelp: 'A kódot a kártyán találjátok, vagy olvassátok be a QR-kódot.',
  enter: 'Belépés',
  checking: 'Ellenőrzés…',
  codeInvalid: 'A kártyán lévő kód 16 karakterből áll. Nézzétek meg újra!',
  codeWrong: 'Ez a kód nem nyitja a küldetést. Nézzétek meg újra a kártyát!',
  loadError: 'Nem sikerült betölteni a küldetést. Ellenőrizzétek az internetkapcsolatot, és töltsétek újra az oldalt.',
  insecure: 'Ez az oldal csak biztonságos (https) kapcsolaton működik.',

  next: 'Tovább',
  back: 'Vissza',
  answerSubmit: 'Ellenőrzés',
  answerEmpty: 'Írjátok be a jelszót!',
  answerWrong: 'Nem ez a jelszó. Próbáljátok újra!',
  answerRight: 'Helyes!',
  solved: 'Megoldva',
  hintAsk: (n, total) => `Kérünk segítséget (${n}/${total})`,
  hintTitle: (n) => `${n}. segítség`,
  clearMarks: 'Jelölések törlése',

  resetConfirm: 'Biztosan újrakezditek? Ezen az eszközön minden haladás törlődik.',
  resetDone: 'A haladás törölve.',

  benchTitle: 'Sebességteszt',
  benchRunning: 'Mérés folyamatban…',
  benchResult: (iterations, ms) => `${iterations.toLocaleString('hu-HU')} PBKDF2-iteráció: ${ms} ms`,
};
