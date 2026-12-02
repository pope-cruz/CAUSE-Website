import { About } from "@/components/sections/About";
import { GetInvolved } from "@/components/sections/GetInvolved";
import { Guides } from "@/components/sections/Guides";
import { Hero } from "@/components/sections/Hero";
import { Impact } from "@/components/sections/Impact";
import { Programs } from "@/components/sections/Programs";
import { Voices } from "@/components/sections/Voices";
import "./home.css";

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Programs />
      <Voices />
      <Guides />
      <Impact />
      <GetInvolved />
    </>
  );
}
