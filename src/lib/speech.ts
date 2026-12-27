export function say(text: string): void {
  if (!('speechSynthesis' in window)) return;

  window.speechSynthesis.cancel();
  const message = new SpeechSynthesisUtterance(text);
  message.lang = 'es-ES';
  message.rate = 0.9;
  window.speechSynthesis.speak(message);
}

/** "22" -> "22. Dos, dos" */
export function ballPhrase(ball: number): string {
  if (ball < 10) return `El ${ball}`;
  return `${ball}. ${String(ball).split('').join(', ')}`;
}