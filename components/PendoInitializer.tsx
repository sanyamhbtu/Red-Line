'use client';

import { useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';

export function PendoInitializer() {
  const { data: session, status } = useSession();
  const initialized = useRef(false);

  // Boot the SDK exactly once with an anonymous visitor.
  useEffect(() => {
    if (!initialized.current && typeof pendo !== 'undefined') {
      pendo.initialize({ visitor: { id: '' } });
      initialized.current = true;
    }
  }, []);

  // When the user signs in, identify them with all available metadata.
  useEffect(() => {
    if (status === 'authenticated' && session?.user && typeof pendo !== 'undefined') {
      pendo.identify({
        visitor: {
          id: session.user.id,
          email: session.user.email || '',
          full_name: session.user.name || '',
          image: session.user.image || '',
        },
      });
    }
  }, [status, session]);

  return null;
}
