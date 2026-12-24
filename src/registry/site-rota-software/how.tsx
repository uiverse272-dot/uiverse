import type { ReactNode } from "react";
import { Clock, Payslip, Swap } from "./demos";

export function How() {
  return (
    <section>
      <div className="rota-w rota-pg">
        <h1>Three things it does all week</h1>
        <p className="rota-lead">Try them. They work here the way they work on a phone behind a counter.</p>
        <div className="rota-steps">
          <Step
            title="Swaps without the group chat"
            about="Somebody asks, somebody says yes, you get told once. If the swap would break a rule, they can't offer it in the first place.">
            <Swap />
          </Step>
          <Step
            title="Clocking in, by standing there"
            about="The phone knows it's in the building. Press once when you start and once when you stop. Forgot? It asks you the next morning.">
            <div className="rota-demo">
              <Clock />
            </div>
          </Step>
          <Step
            title="Payday is one file"
            about="Hours, holiday and overtime in the shape your accountant already asks for. Tick what they need.">
            <div className="rota-demo">
              <Payslip />
            </div>
          </Step>
        </div>
      </div>
    </section>
  );
}

const Step = ({ title, about, children }: { title: string; about: string; children: ReactNode }) => (
  <div className="rota-step">
    <div>
      <h2>{title}</h2>
      <p>{about}</p>
    </div>
    {children}
  </div>
);
