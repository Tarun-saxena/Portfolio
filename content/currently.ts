export interface CurrentlyItem {
  label: string;
  value: string;
}

export interface CurrentlyImage {
  src: string;
  alt: string;
}

export interface CurrentlyData {
  items: CurrentlyItem[];
  images: CurrentlyImage[];
  lastUpdated: string;
}

export const CURRENTLY: CurrentlyData = {
  items: [
    { label: "Building", value: "Retry-storm simulator" },
    { label: "Learning", value: "System design (Vidya Bodha)" },
    { label: "Practicing", value: "DSA in C++" },
    { label: "Listening to", value: "Midnight City — M83" },
  ],
  images: [
    { src: "/currently/1.svg", alt: "Retry-storm backoff curves" },
    { src: "/currently/2.svg", alt: "Distributed system nodes diagram" },
    { src: "/currently/3.svg", alt: "Audio waveform and terminal card" },
  ],
  lastUpdated: "Dec 2026",
};
