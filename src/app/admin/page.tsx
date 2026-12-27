'use client';

import { useState } from 'react';
import { Controls } from '../../components/admin/Controls';
import { PinGate } from '../../components/admin/PinGate';

export default function AdminPage() {
  const [pin, setPin] = useState<string | null>(null);

  return pin ? <Controls pin={pin} /> : <PinGate onValid={setPin} />;
}