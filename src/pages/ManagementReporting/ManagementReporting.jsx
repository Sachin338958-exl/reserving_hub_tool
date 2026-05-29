import React from "react";
import { Button } from "primereact/button";
import "./ManagementReporting.scss";

const POWER_BI_URL =
  process.env.REACT_APP_POWER_BI_URL || "https://app.powerbi.com/";

const ManagementReporting = () => {
  const openPowerBiSecurely = () => {
    const newWindow = window.open(POWER_BI_URL, "_blank", "noopener,noreferrer");

    if (newWindow) {
      newWindow.opener = null;
    }
  };

  return (
    <div className="ManagementReporting-component">
      <div className="mr-hero">
        <div className="mr-hero__content">
          <p className="mr-kicker">Reserving Hub Insights</p>
          <h1>Management Reporting</h1>
          <p>
            This screen is a read-only reporting gateway for Reserving Hub users.
            It provides executive context across valuation, data diagnostic, and
            assumption workflows before opening the governed Power BI dashboard.
          </p>
          <div className="mr-actions flex align-items-center gap-3 flex-wrap">
            <Button
              type="button"
              className="mr-open-report-btn"
              onClick={openPowerBiSecurely}
              label="Open Power BI Report"
              icon="pi pi-external-link"
            />
            <a
              href={POWER_BI_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mr-fallback-link"
            >
              If the button does not open, use this secure link.
            </a>
          </div>
        </div>
      </div>

      <div className="mr-context-grid">
        <section className="mr-card">
          <h2>Business Reporting Scope</h2>
          <ul>
            <li>Valuation Module reserve movement and ultimate loss monitoring</li>
            <li>Data Diagnostic trend and triangle quality visibility</li>
            <li>LDF Selection, assumptions, and allocation impact snapshots</li>
          </ul>
        </section>

        <section className="mr-card">
          <h2>Governance and Access</h2>
          <ul>
            <li>Read-only context page in the application UI</li>
            <li>Secure redirect to Power BI using isolated browser tab settings</li>
            <li>Enterprise authentication and workspace permissions apply</li>
          </ul>
        </section>

        <section className="mr-card">
          <h2>Intended Audience</h2>
          <ul>
            <li>Reserving managers reviewing quarter-end position</li>
            <li>Actuarial leads validating method and assumption changes</li>
            <li>Business stakeholders tracking portfolio-level outcomes</li>
          </ul>
        </section>

        <section className="mr-card">
          <h2>How To Use</h2>
          <ul>
            <li>Review context from Summary and Valuation outputs</li>
            <li>Open Power BI report for detailed interactive analytics</li>
            <li>Use platform filters in BI for underwriting unit and valuation period</li>
          </ul>
        </section>

        <section className="mr-card">
          <h2>Pre-Valuation Diagnostics</h2>
          <ul>
            <li>Review key data quality and stability checks performed prior to valuation, including exposure, claims development, and anomaly indicators.</li>
            <li>Identify movements, trends, or outliers that could materially influence reserving assumptions or model outputs.</li>
            <li>Confirm readiness of data and methods before proceeding to valuation, ensuring transparency and auditability of inputs.</li>
          </ul>
        </section>

        <section className="mr-card">
            <h2>Valuation Executive Summary</h2>
            <ul>
                <li>Summarises the valuation results, key reserve estimates, and movements versus prior valuation.</li>
                <li>Highlights primary drivers of change, material assumptions, and areas requiring management attention.</li>
                <li>Provides an executive-level view of uncertainty, sensitivities, and overall reserving adequacy.</li>
            </ul> 
        </section>

      </div>
    </div>
  );
};

export default ManagementReporting;
