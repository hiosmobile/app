import React from "react";
import { Card, PageHeader } from "../../../components/HiMaterial";
import ScrollTop from "../../assets/buttons/scrolltop.bmp";

export default function PrivacyPolicy() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.documentElement.scrollTo({ top: 0, behavior: "smooth" });
    const rootDiv = document.getElementById("root");
    if (rootDiv) rootDiv.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="container mt-4 mb-5">
      <PageHeader
        title="Privacy"
        subtitle="Take a look at how we process your personal data below."
        className="pb-3 joinTop delay-1 metro-anim-list-item"
      />

      <Card className="joinBottom delay-3 metro-anim-list-item text-start">
        <h3>
          How we process your details and data
        </h3>
        <p>We do not share your personal information or details with anyone. Your account details are safely stored on servers owned by Google, and neither us nor Google can view your full name or password.<br /><br />Your synced settings preferences are also anonymised so that your preferences cannot be personally linked to you.<br /><br />This is the end of the Harmony privacy policy.</p>
      </Card>
    </main>
  );
}
