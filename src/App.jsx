import { Suspense, lazy, useLayoutEffect, useRef, useState } from "react";
import { useContext } from "react";

import { GameContext } from "./context/GameContextProvider";
import Loader from "./components/Loader";

const GameBoard = lazy(() => import("./components/GameBoard"));
const ButtonMenu = lazy(() => import("./components/ButtonMenu"));
const Result = lazy(() => import("./components/Result"));
const Sound = lazy(() => import("./components/Sound"));
const Header = lazy(() => import("./components/Header"));
const Login = lazy(() => import("./components/Login"));

// Shrinks the board (as one unit, so the design stays the same) when the
// screen is too narrow or too short for it. Never scales above 1.
function useBoardScale(mainRef) {
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    function update() {
      const rem =
        parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const width = window.innerWidth;
      const height = mainRef.current?.clientHeight || window.innerHeight * 0.95;

      // Widest visible part is the button menu (w-[25rem] / sm:w-[30rem]).
      const contentWidth = (width >= 640 ? 30 : 25) * rem;
      // Board is centred; Santa's hat sits a bit below its top edge and the
      // button menu ends 21.5rem below its centre.
      const topHalf = (width >= 768 ? 20 : 18) * rem * 0.85;
      const bottomHalf = 21.5 * rem;
      const headerHeight = (width >= 1280 ? 5.5 : 3.5) * rem;

      const fitWidth = (width - rem) / contentWidth;
      const fitBottom = (height / 2 - 0.5 * rem) / bottomHalf;
      const fitTop = (height / 2 - headerHeight) / topHalf;

      setScale(Math.max(0.35, Math.min(1, fitWidth, fitBottom, fitTop)));
    }

    update();
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    };
  }, [mainRef]);

  return scale;
}

function App() {
  const { start } = useContext(GameContext);
  const mainRef = useRef(null);
  const scale = useBoardScale(mainRef);

  return (
    <Suspense fallback={<Loader />}>
      <div className="app-screen w-screen bg-app-banner bg-center bg-cover overflow-hidden">
        <main
          ref={mainRef}
          className="app-main relative flex w-screen justify-center items-center"
        >
          <Header />
          <Sound />
          {!start ? (
            <Login />
          ) : (
            <>
              <div
                className="relative flex shrink-0 justify-center items-center w-[36rem] h-[36rem] md:w-[40rem] md:h-[40rem] bg-gameboard-background bg-center bg-contain bg-no-repeat"
                style={scale < 1 ? { transform: `scale(${scale})` } : undefined}
              >
                <GameBoard />
                <ButtonMenu />
              </div>
              <Result />
            </>
          )}{" "}
        </main>
        <footer className="text-center lg:text-sm md:text-sm font-semibold text-red-700">
          © 2027 Made❤by Bishoy
        </footer>
      </div>
    </Suspense>
  );
}

export default App;
