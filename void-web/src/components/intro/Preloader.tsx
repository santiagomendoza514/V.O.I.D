import PreloaderAnimado, { CLAVE_INTRO } from './PreloaderAnimado';

/*
  Este script corre mientras el navegador lee el HTML, antes del primer pintado
  y antes de que cargue React. Si la intro ya se vio en esta pestaña, la marca
  como vista y el CSS la oculta: sin él, quien vuelve a la home vería un
  destello negro antes de que React la retirara.

  Vive en un componente de servidor a propósito: React no ejecuta los <script>
  que dibuja un componente de cliente.
*/
// En desarrollo, /?intro la repite: el script no la oculta.
const SALVO_FORZADA =
  process.env.NODE_ENV === 'development' ? `&&!/[?&]intro\\b/.test(location.search)` : '';

const OCULTAR_SI_YA_SE_VIO = `try{if(sessionStorage.getItem(${JSON.stringify(CLAVE_INTRO)})${SALVO_FORZADA}){['void-intro','void-intro-progreso'].forEach(function(i){var e=document.getElementById(i);if(e)e.setAttribute('data-visto','')})}}catch(e){}`;

/** El preloader de la home. Se ve una vez por sesión. */
export default function Preloader() {
  return (
    <>
      <PreloaderAnimado />
      <script dangerouslySetInnerHTML={{ __html: OCULTAR_SI_YA_SE_VIO }} />
    </>
  );
}
