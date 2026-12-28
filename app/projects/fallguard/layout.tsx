import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FallGuard — Spatial Pose AI & 24GHz mmWave Radar',
  description:
    'Interactive elderly fall-detection simulator combining YOLOv8m-Pose + BoT-SORT, HLK-LD2450 24GHz mmWave radar SAFE/DANGER zones, dual-axis MG996R kinematics, and Tailscale Mesh VPN.',
  openGraph: {
    title: 'FallGuard — Spatial Care & Pose AI | An Phan',
    description:
      'Interactive radar + 17-keypoint YOLOv8m-Pose fall detection simulator and embedded hardware architecture.',
  },
};

export default function FallGuardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
