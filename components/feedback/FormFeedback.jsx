'use client';

import {useEffect} from 'react';
import {Toaster} from 'sonner';
import {installFormFeedback} from '../../lib/client/form-feedback';

export default function FormFeedback({config}) {
  useEffect(()=>installFormFeedback(config),[config]);
  return <Toaster position="top-right" richColors closeButton duration={6000}
    toastOptions={{style:{fontFamily:'Inter, sans-serif',borderRadius:'16px'}}}/>;
}
