import { Boktaboli } from "./components/Boktaboli";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { History } from "./components/History";
import { QuizIntro } from "./components/QuizIntro";
import { Rules } from "./components/Rules";
import { Splash } from "./components/Splash";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Splash />
      <main>
        <QuizIntro />
        <History />
        <Boktaboli />
        <Rules />
      </main>
      <Footer />
    </>
  );
}
