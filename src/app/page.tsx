import { About } from "@/components/sections/About";
import { GetInvolved } from "@/components/sections/GetInvolved";
import { Guides } from "@/components/sections/Guides";
import { Hero } from "@/components/sections/Hero";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Impact } from "@/components/sections/Impact";
import { Programs } from "@/components/sections/Programs";

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Programs />
      <Guides />
      <HowItWorks />
      <Impact />
      <GetInvolved />
    </>
  );
}
