import {notFound} from 'next/navigation';
import LoadingScreen from '../../components/loading/LoadingScreen';

export const metadata={title:'Loading preview'};
export default function LoadingPreview(){
  if(process.env.NODE_ENV!=='development')notFound();
  return <LoadingScreen active/>;
}
