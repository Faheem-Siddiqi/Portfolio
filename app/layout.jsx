import '../styles/reference.css';
import '../styles/site.css';
import '../styles/loader.css';
import FormFeedback from '../components/feedback/FormFeedback';
import SvgDefinitions from '../components/site/SvgDefinitions';
import {getSiteConfig} from '../lib/site-config';

export const metadata={
  title:{default:'Shafaq Iqbal | Psychologist',template:'%s | Shafaq Iqbal'},
  description:'A personal space for psychological support with Shafaq Iqbal in Rawalpindi and online.',
  icons:{icon:'/assets/framerusercontent.com/images/ituV1ZXarxztAljJYQXt2yLbe2o.png'},
};

export default function RootLayout({children}) {
  return <html lang="en"><body>
    {children}
    <SvgDefinitions/>
    <FormFeedback config={getSiteConfig()}/>
  </body></html>;
}
