import React, { useEffect, useState } from "react";
import OpeningScreen from "./components/OpeningScreen";
import BirthdayCake from "./components/BirthdayCake";
import BirthdayLetter from "./components/BirthdayLetter";
import DigitalPortrait from "./components/DigitalPortrait";
import WishMailbox from "./components/WishMailbox";
import FinalSection from "./components/FinalSection";
import OwnerInbox from "./components/OwnerInbox";

function getRouteFromLocation() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("view") === "inbox" || window.location.hash.startsWith("#/inbox")) {
    return "inbox";
  }
  return "birthday";
}

export default function App() {
  const [route, setRoute] = useState(getRouteFromLocation);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const onRouteChange = () => setRoute(getRouteFromLocation());
    window.addEventListener("hashchange", onRouteChange);
    window.addEventListener("popstate", onRouteChange);
    return () => {
      window.removeEventListener("hashchange", onRouteChange);
      window.removeEventListener("popstate", onRouteChange);
    };
  }, []);

  useEffect(() => {
    const shouldLock = route === "birthday" && !entered;
    document.body.style.overflow = shouldLock ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [route, entered]);

  const handleEnter = () => {
    window.scrollTo({ top: 0 });
    setEntered(true);
  };

  const handleReturnToStart = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.setTimeout(() => setEntered(false), 350);
  };

  if (route === "inbox") {
    return <OwnerInbox />;
  }

  return (
    <div className="page-shell">
      {!entered && <OpeningScreen onEntered={handleEnter} />}

      <header className="editorial-topbar">
        <span className="topbar-brand">Arya</span>
        <nav className="topbar-nav" aria-label="Birthday sections">
          <a href="#cake">Cake</a>
          <a href="#letter">Letter</a>
          <a href="#portrait">Arya</a>
          <a href="#mailbox">Secret Mailbox</a>
        </nav>
      </header>

      <main>
        <BirthdayCake />
        <hr className="section-divider" />
        <BirthdayLetter />
        <DigitalPortrait />
        <WishMailbox />
      </main>

      <FinalSection onReturnToStart={handleReturnToStart} />
    </div>
  );
}
