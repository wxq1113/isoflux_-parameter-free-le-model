import React from 'react';

const TheorySection: React.FC = () => {
  return (
    <div className="bg-white p-8 rounded-lg shadow-sm border border-slate-200 mt-8 prose prose-slate max-w-none">
      <h2 className="text-2xl font-bold text-slate-900 border-b pb-2 mb-6">2. Theoretical Framework</h2>
      
      <p>
        This study establishes a physically-based, parameter-free framework for quantifying the theoretical Isothermal Latent Heat Flux ($LE_&#123;iso&#125;$). By conceptualizing the land-atmosphere interaction as a thermodynamic mixing process within a closed system, we derive the theoretical equilibrium state and the corresponding energy partitioning based on gradient ratios.
      </p>

      <h3 className="text-lg font-semibold text-slate-800 mt-6 mb-2">2.1 The System Mixing Equilibrium Temperature ($T_r$)</h3>
      <p>
        We consider a closed thermodynamic system consisting of a saturated surface parcel (at temperature $T_s$) and an overlying air parcel (at temperature $T_a$ and vapor pressure $e_a$). Assuming the system is momentarily isolated from external energy inputs, the parcels exchange heat and mass adiabatically until they reach a unified thermal equilibrium temperature, denoted as $T_r$.
      </p>
      <p>
        According to the First Law of Thermodynamics, the total enthalpy of the coupled system is conserved during this mixing process. The conservation equation is formulated as:
      </p>
      <div className="bg-slate-50 p-4 rounded-md my-4 font-mono text-sm overflow-x-auto">
        H_initial = H_final<br/>
        [c_p T_s + λ q^*(T_s)] + [c_p T_a + λ q_a] = 2c_p T_r + λ [q^*(T_r) + q_a]
      </div>
      <p>
        Where $c_p$ is the specific heat of air, $\lambda$ is the latent heat of vaporization, and $q^*$ represents the saturation specific humidity. Note that the ambient humidity $q_a$ is conserved in the air parcel during the sensible heat exchange phase. By expressing humidity in terms of vapor pressure ($e$) via the psychrometric constant ($\gamma = c_p P / \varepsilon \lambda$), the conservation equation simplifies to a non-linear relationship solving for $T_r$:
      </p>
      <div className="bg-slate-50 p-4 rounded-md my-4 font-mono text-sm font-bold">
        e^*(T_r) + 2γ T_r = e^*(T_s) + γ(T_s + T_a) &nbsp;&nbsp;(Eq. 1)
      </div>
      <p>
        Here, $T_r$ represents the <strong>System Mixing Temperature</strong>, a thermodynamic reference state determined solely by the initial thermal conditions of the surface and the air.
      </p>

      <h3 className="text-lg font-semibold text-slate-800 mt-6 mb-2">2.2 The Gradient Ratio Hypothesis</h3>
      <p>
        To quantify the latent heat flux without empirical aerodynamic parameters, we employ a geometric interpretation in the Temperature-Vapor Pressure ($T-e$) space. We propose the <strong>Gradient Ratio Hypothesis</strong>: the partition of available energy ($R_n - G$) into latent heat flux is proportional to the ratio of the latent driving force at equilibrium to the total thermodynamic driving force of the initial state.
      </p>
      <ol className="list-decimal pl-5 space-y-2">
        <li>
          <strong>Total Thermodynamic Distance ($D_&#123;total&#125;$)</strong>:
          This represents the total enthalpy gradient between the surface and the atmosphere in the initial state, projected onto the vapor pressure axis:
          <div className="bg-slate-50 p-2 rounded-md my-2 font-mono text-sm">
            D_total = [e^*(T_s) - e_a] + γ(T_s - T_a) &nbsp;&nbsp;(Eq. 2)
          </div>
        </li>
        <li>
          <strong>Isothermal Driving Distance ($D_&#123;iso&#125;$)</strong>:
          At the theoretical equilibrium temperature $T_r$, the sensible heat flux vanishes ($H=0$). The remaining driving force for evaporation is purely the vapor pressure deficit between the saturated surface at $T_r$ and the ambient air:
          <div className="bg-slate-50 p-2 rounded-md my-2 font-mono text-sm">
            D_iso = e^*(T_r) - e_a &nbsp;&nbsp;(Eq. 3)
          </div>
        </li>
      </ol>

      <h3 className="text-lg font-semibold text-slate-800 mt-6 mb-2">2.3 Thermodynamic Constraints</h3>
      <p>
        The only physical limitation imposed on this theoretical framework is the <strong>Thermodynamic Feasibility Constraint</strong>. Evaporation can only proceed if the equilibrium state represents a potential for vaporization rather than condensation.
      </p>
      <p>
        If the ambient actual vapor pressure ($e_a$) exceeds the saturation vapor pressure at the calculated equilibrium temperature ($e^*(T_r)$), the system is effectively supersaturated relative to the equilibrium state. In this scenario, the isothermal driving force vanishes ($D_&#123;iso&#125; = 0$), implying that the theoretical potential for evaporation is zero (or negative, indicating potential condensation).
      </p>
      <div className="bg-slate-50 p-4 rounded-md my-4 font-mono text-sm font-bold border-l-4 border-blue-500">
        D'_iso = max(0, e^*(T_r) - e_a) &nbsp;&nbsp;(Eq. 4)
      </div>
      <p>
        In the graphical representation ($T-e$ space), this condition corresponds to the scenario where the air isenthalp intersects the saturation curve at a point below the ambient vapor pressure level, resulting in the coalescence or inversion of the driving gradient.
      </p>

      <h3 className="text-lg font-semibold text-slate-800 mt-6 mb-2">2.4 Final Formulation</h3>
      <p>
        Combining the available energy with the gradient ratio, the isothermal latent heat flux is calculated as:
      </p>
      <div className="bg-slate-50 p-4 rounded-md my-4 font-mono text-xl text-center text-blue-700 font-bold">
        LE_iso = (Rn - G) × (D'_iso / D_total) &nbsp;&nbsp;(Eq. 5)
      </div>
      <p>
        This formulation provides a theoretically closed solution for potential evaporation that implicitly accounts for surface-atmosphere coupling without requiring parameterization of aerodynamic conductance ($g_a$) or surface resistance ($r_s$).
      </p>
    </div>
  );
};

export default TheorySection;