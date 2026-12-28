import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'IoT RFID Vault — ESP32 FreeRTOS Hardware Testbench',
  description:
    'Interactive 13.56MHz MIFARE hardware lab featuring ESP32 dual-core FreeRTOS xQueue offline caching, SPI logic analyzer, FastAPI asyncio.Lock() concurrency simulator, and PCB schematic.',
  openGraph: {
    title: 'IoT RFID Vault — ESP32 Hardware Testbench | An Phan',
    description:
      'Interactive 13.56MHz RFID + ESP32 FreeRTOS + FastAPI ACID Mutex lab and hardware autopsy.',
  },
};

export default function RfidLayout({ children }: { children: React.ReactNode }) {
  return children;
}
