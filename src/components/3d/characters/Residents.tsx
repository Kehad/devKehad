import { createContext, useEffect, useRef, useState } from "react";
import { Hand, MessagesSquare, X } from "lucide-react";

export const residents = [
  { name: "Ada", x: -21.6, z: 1.9, yaw: -1.9, shirt: "#14a39b", stop: 0,
    greeting: "Just arrived? The coral house is Kehad’s studio. Try the chair at the desk.",
    reply: "Hey, welcome! See if you can find all the stars inside." },
  { name: "Tobi", x: -19, z: 4.9, yaw: 1.0, shirt: "#fa8852", stop: 3,
    greeting: "We’re picking our favourite builds. Have you tried TaxNaija yet?",
    reply: "Good to meet you! The yellow gallery has the full collection." },
  { name: "Zee", x: -17.5, z: 5.3, yaw: -1.9, shirt: "#4e67be", stop: 1,
    greeting: "I’m trying out the big keyboard in the teal house. Want to see Kehad’s tools?",
    reply: "Hi there! Pick a key inside to meet a skill." },
  { name: "Femi", x: -18, z: 6.5, yaw: 3.4, shirt: "#fff0bb", stop: 2,
    greeting: "Curious how Kehad got here? Follow the timeline in the purple house.",
    reply: "Hey! I’ll show you the way to the timeline." },
];

export function nearestResident([x, z]: number[]) {
  let nearest = -1, distance = 3.6;
  residents.forEach((person, i) => {
    const d = Math.hypot(person.x - x, person.z - z);
    if (d < distance) { nearest = i; distance = d; }
  });
  return nearest;
}

export const StreetContext = createContext({
  position: { current: [0, 0] }, talking: -1, greet: (_i: number) => {},
});

export function Conversation({ index, destination, close, wave, visit }: {
  index: number; destination: string; close: () => void; wave: () => void; visit: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [replied, reply] = useState(false);
  const person = residents[index];
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog ref={dialog} className="conversation" aria-label={"Chat with " + person.name} onCancel={close}>
      <header><MessagesSquare size={19} />{person.name}
        <button onClick={close} aria-label="End conversation"><X size={20} /></button>
      </header>
      <p aria-live="polite">{replied ? person.reply : person.greeting}</p>
      <footer>
        <button onClick={() => { wave(); reply(true); }}><Hand size={16} />{replied ? "Wave again" : "Wave back"}</button>
        <button onClick={visit}>Visit {destination}</button>
      </footer>
    </dialog>
  );
}
