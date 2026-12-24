import { Rota } from "./rota";

export function Home() {
  return (
    <section>
      <Rota />
      <div className="rota-why">
        <div className="rota-w">
          <div>
            <h2>It argues with you</h2>
            <p>
              Nobody closes at ten and opens at seven. Nobody works six days because they were too polite to say. It tells you before they
              do.
            </p>
          </div>
          <div>
            <h2>It knows the budget</h2>
            <p>Wages add up with every tap. No surprise on the last Friday of the month.</p>
          </div>
          <div>
            <h2>Everyone gets it</h2>
            <p>One tap sends the week to every phone. If it changes, only the people it touches hear about it.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
