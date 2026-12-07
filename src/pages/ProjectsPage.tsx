import { useState } from "react";
import { WorksWheel, type WorksWheelItem } from "@/components/ui/works-wheel";
import { CERTIFICATES, PROJECTS } from "@/data/portfolioData";

const WHEEL_WORKS: WorksWheelItem[] = [
  {
    title: PROJECTS[0].title,
    subtitle: `${PROJECTS[0].subtitle} • ${PROJECTS[0].year}`,
    description: PROJECTS[0].summary,
    tags: PROJECTS[0].tags,
    image: PROJECTS[0].image,
    href: `/projects/${PROJECTS[0].id}`,
    bgColor: "#fbe4d2",
  },
  {
    title: PROJECTS[1].title,
    subtitle: `${PROJECTS[1].subtitle} • ${PROJECTS[1].year}`,
    description: PROJECTS[1].summary,
    tags: PROJECTS[1].tags,
    image: PROJECTS[1].image,
    href: `/projects/${PROJECTS[1].id}`,
    bgColor: "#fad4b8",
  },
  {
    title: PROJECTS[2].title,
    subtitle: `${PROJECTS[2].subtitle} • ${PROJECTS[2].year}`,
    description: PROJECTS[2].summary,
    tags: PROJECTS[2].tags,
    image: PROJECTS[2].image,
    href: CERTIFICATES[0].credentialUrl,
    bgColor: "#f7cab0",
  },
  {
    title: "Conveyor Belt ML Predictor",
    subtitle: "SIH Hardware Finalist • 2023",
    description:
      "Machine Learning system predicting wear and tear of cable belt conveyor ropes and industrial belts in real time.",
    tags: ["Python", "ML", "IoT"],
    image: "/images/cert-ml-hardware.jpg",
    href: CERTIFICATES[2].credentialUrl,
    bgColor: "#fdece0",
  },
  {
    title: "Informatica Cloud ETL Pipelines",
    subtitle: "Cognizant Data Engineering • 2025",
    description:
      "Scalable on-premise and cloud ETL integration workflows built with Informatica PowerCenter, IICS, SQL, and Linux.",
    tags: ["SQL", "Informatica", "ETL"],
    image: "/images/cert-ml-hardware.jpg",
    href: "/projects/informatica-etl",
    bgColor: "#f5cfb4",
  },
  {
    title: "Bulk Mail Service Application",
    subtitle: "Smart India Hackathon • 2022",
    description:
      "High-throughput automated enterprise bulk mailing platform engineered for reliable scheduled dispatch.",
    tags: ["Python", "Django", "Automation"],
    image: "/images/cert-cyber-ai.jpg",
    href: CERTIFICATES[3].credentialUrl,
    bgColor: "#f9d9c4",
  },
];

export default function ProjectsPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentBg = WHEEL_WORKS[activeIndex]?.bgColor ?? "#fbe4d2";

  return (
    <div
      className="h-[100dvh] min-h-[100svh] w-full transition-colors duration-700 ease-out"
      style={{ backgroundColor: currentBg }}
    >
      <WorksWheel
        items={WHEEL_WORKS}
        label="Projects"
        action="Open"
        onActiveChange={setActiveIndex}
      />
    </div>
  );
}
