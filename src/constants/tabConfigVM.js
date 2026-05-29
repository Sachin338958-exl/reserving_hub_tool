import PrimaryExposure from "../pages/ValuationsModule/PrimaryExposure/PrimaryExposure";
import { PREMIUM_EXPOSURE_OPTIONS } from "./valuation.js";
import Counts from "../pages/ValuationsModule/Counts/Counts";
// import LossesTable from "../components/TableComponents/LossesTable";
import Alae from "../pages/ValuationsModule/Alae/Alae";
import Loadings from "../pages/ValuationsModule/Loadings/Loadings";
import Summary from "../pages/ValuationsModule/Summary/Summary";

import PaidDm from "../pages/ValuationsModule/Losses/DmUltimate/PaidDm/PaidDm";
import IncurredDm from "../pages/ValuationsModule/Losses/DmUltimate/IncurredDm/IncurredDm";
import CaseDm from "../pages/ValuationsModule/Losses/DmUltimate/CaseDm/CaseDm";
import ReportedDm from "../pages/ValuationsModule/Counts/ReportedDm/ReportedDm";
import ClosedDm from "../pages/ValuationsModule/Counts/ClosedDm/ClosedDm";
import InitialExpectedUltimateCounts from "../pages/ValuationsModule/Counts/Apriori/InitialExpectedUltimateCounts/InitialExpectedUltimateCounts";
import FrequencyCounts from "../pages/ValuationsModule/Counts/Apriori/Frequency/Frequency";
import Apriori from "../pages/ValuationsModule/Losses/Apriori/Apriori";
import BfUltimate from "../pages/ValuationsModule/Losses/BfUltimate/BfUltimate";
import FrequencySeverity from "../pages/ValuationsModule/Losses/FrequencySeverity/FrequencySeverity";
import ExposureBased from "../pages/ValuationsModule/Losses/ExposureBased/ExposureBased";
import CapeCod from "../pages/ValuationsModule/Losses/CapeCod/CapeCod";
import SelectionOfUltimates from "../pages/ValuationsModule/Losses/SelectionOfUltimates/SelectionOfUltimates";
import InitialExpectedUltimateLoss from "../pages/ValuationsModule/Losses/Apriori/InitialExpectedUltimateLoss/InitialExpectedUltimateLoss";
import LossRatios from "../pages/ValuationsModule/Losses/Apriori/LossRatios/LossRatios";
import LossRate from "../pages/ValuationsModule/Losses/Apriori/LossRate/LossRate";
import Severity from "../pages/ValuationsModule/Losses/Apriori/Severity/Severity";
import ILBFRate from "../pages/ValuationsModule/Losses/BfUltimate/ILBFRate/ILBFRate";
import ILBFRatio from "../pages/ValuationsModule/Losses/BfUltimate/ILBFRatio/ILBFRatio";
import ILBFSeverity from "../pages/ValuationsModule/Losses/BfUltimate/ILBFSeverity/ILBFSeverity";
import PLBFSeverity from "../pages/ValuationsModule/Losses/BfUltimate/PLBFSeverity/PLBFSeverity";
import PLBFRate from "../pages/ValuationsModule/Losses/BfUltimate/PLBFRate/PLBFRate";
import PLBFRatio from "../pages/ValuationsModule/Losses/BfUltimate/PLBFRatio/PLBFRatio";
import UltimateLossRate from "../pages/ValuationsModule/Losses/ExposureBased/UltimateLossRate/UltimateLossRate";
import UltimateLossRatio from "../pages/ValuationsModule/Losses/ExposureBased/UltimateLossRatio/UltimateLossRatio";
import UltimateSelection from "../pages/ValuationsModule/Losses/SelectionOfUltimates/UltimateSelection/UltimateSelection";
import SummaryUltimates from "../pages/ValuationsModule/Losses/SelectionOfUltimates/Summary/Summary";
import UltimateSummary from "../pages/ValuationsModule/Summary/UltimateSummary/UltimateSummary";
import ReverseRanges from "../pages/ValuationsModule/Summary/ReverseRanges/ReverseRanges";
import AnalysisOfChange from "../pages/ValuationsModule/Summary/analysisOfChange/AnalysisOfChange";
import AnalysisChangeLoss from "../pages/ValuationsModule/Summary/analysisOfChange/Loss/Loss";
import AnalysisChangeALAE from "../pages/ValuationsModule/Summary/analysisOfChange/ALAE/ALAE";
import IncurredLoss from "../pages/ValuationsModule/Summary/ActualVsExpected/OriginalExpected/IncurredLoss/IncurredLoss";
import Premium from "../pages/ValuationsModule/PrimaryExposure/Premium/Premium"
import Exposure from "../pages/ValuationsModule/PrimaryExposure/Exposure/Exposure"



export const tabConfig = [
    {
        label: "Summary",
        component: Summary,
        children: [
            { label: "Ultimate Summary", component: UltimateSummary, disabled: false, hasToggle: false, },
            { label: "IBNR Summary", component: UltimateSummary, disabled: true, hasToggle: false, },
            {
                label: "Actual Vs Expected",
                disabled: false,
                hasToggle: false,
                children: [
                    {
                        label: "Original Expected",
                        disabled: false,
                        hasToggle: false,
                        children: [
                            { label: "Incurred Loss", component: IncurredLoss, disabled: false, hasToggle: false, },
                            { label: "Paid Loss", component: Summary, disabled: true, hasToggle: false, },
                            { label: "Incurred ALAE", component: Summary, disabled: true, hasToggle: false, },
                            { label: "Paid ALAE", component: Summary, disabled: true, hasToggle: false, },
                            { label: "Incurred Count", component: Summary, disabled: true, hasToggle: false, },
                            { label: "Closed Count", component: Summary, disabled: true, hasToggle: false, },
                        ],
                    },
                    { label: "Dolph Rob Fit", component: Summary, disabled: true, hasToggle: false, },
                ],
            },
            {
                label: "Analysis of Change",
                component: AnalysisOfChange,
                disabled: false,
                hasToggle: false,
                children: [
                    { label: "Loss", component: AnalysisChangeLoss, disabled: false, hasToggle: false, },
                    { label: "ALAE", component: AnalysisChangeALAE, disabled: true, hasToggle: false, },
                ]
            },
            { label: "Reserve Ranges", component: ReverseRanges, disabled: true, hasToggle: false, },
        ],
    },
    {
        label: "Premium Exposure",
        component: PrimaryExposure,
        disabled: false, // dynamically disable/enable
        hasToggle: false, // does this tab need the table/chart toggle?
        children: [
             { label: "Premium", component: Premium, disabled: false, hasToggle: false, },
             { label: "Exposure", component: Exposure, disabled: false, hasToggle: false, },
        ]
    },
    {
        label: "Counts",
        component: Counts,
        disabled: false, // dynamically disable/enable
        hasToggle: false, // does this tab need the table/chart toggle?
        children: [
            { label: "Frequency Trend", component: ReportedDm, disabled: true, hasToggle: false    },
            {
                label: "DM Ultimate",
                children: [
                    { label: "Reported DM", component: ReportedDm, disabled: false, hasToggle: false, },
                    { label: "Closed DM", component: ClosedDm, disabled: false, hasToggle: false, },
                ],
            },
            {
                label: "Apriori",
                children: [
                    { label: "Initial Expected Ultimate Counts", component: InitialExpectedUltimateCounts, disabled: false, hasToggle: false, },
                    { label: "Frequency", component: FrequencyCounts, disabled: false, hasToggle: true, toggleOptions: ["Table", "Chart"], renderToggleInComponent: true },
                ],
            },
            { label: "BF Ultimate", component: ReportedDm, disabled: true, hasToggle: false    },
            { label: "Exposure Based", component: ReportedDm, disabled: true, hasToggle: false    },
            { label: "Selection Of Ultimates", component: ReportedDm, disabled: true, hasToggle: false    },
        ],
    },
    {
        label: "Losses",
        children: [
            // { label: "Selection of Ultimates", component: SelectionOfUltimates, disabled: true, hasToggle: false, },
            {
                label: "DM Ultimate",
                children: [
                    { label: "Paid DM", component: PaidDm, disabled: false, hasToggle: false, },
                    { label: "Incurred DM", component: IncurredDm, disabled: false, hasToggle: false, },
                    { label: "Cases DM", component: CaseDm, disabled: false, hasToggle: false, },
                ],
            },
            {
                label: "Apriori", component: Apriori, children: [
                    { label: "Initial Expected Ultimate Loss", component: InitialExpectedUltimateLoss, disabled: false, hasToggle: false, },
                    { label: "Loss Ratios", component: LossRatios, disabled: false, hasToggle: true, toggleOptions: ["Table", "Chart"] },
                    { label: "Loss Rate", component: LossRate, disabled: true, hasToggle: false, },
                    { label: "Severity", component: Severity, disabled: true, hasToggle: false, },
                ]
            },
            {
                label: "BF Ultimate", component: BfUltimate, children: [
                    { label: "Incurred Loss BF - Based on Selected Loss Ratio", component: ILBFRatio, disabled: false, hasToggle: false, },
                    { label: "Paid Loss BF - Based on Selected Loss Ratio", component: PLBFRatio, disabled: false, hasToggle: false, },
                    { label: "Incurred Loss BF - Based on Selected Loss Rate", component: ILBFRate, disabled: true, hasToggle: false, },
                    { label: "Paid Loss BF - Based on Selected Loss Rate", component: PLBFRate, disabled: true, hasToggle: false, },
                    { label: "Incurred Loss BF - Based on Selected Severity", component: ILBFSeverity, disabled: true, hasToggle: false, },
                    { label: "Paid Loss BF - Based on Selected Severity", component: PLBFSeverity, disabled: true, hasToggle: false, },
                ]
            },
            { label: "Frequency Severity", component: FrequencySeverity, disabled: true, hasToggle: false, },
            {
                label: "Exposure Based", component: ExposureBased, children: [
                    { label: "Ultimate Loss - Based on Selected Loss Ratio", component: UltimateLossRatio, disabled: false, hasToggle: false, },
                    { label: "Ultimate Loss - Based on Selected Loss Rate", component: UltimateLossRate, disabled: true, hasToggle: false, },
                ]
            },
            { label: "Cape Cod", component: CapeCod, disabled: true, hasToggle: false, },
            {
                label: "Selection of Ultimates", component: SelectionOfUltimates, children: [
                    { label: "Ultimate Selection", component: UltimateSelection, disabled: false, hasToggle: false, },
                    { label: "Summary", component: SummaryUltimates, disabled: false, hasToggle: false, },
                ]
            },

        ],
    },
    {
        label: "ALAE",
        component: Alae,
        disabled: true, // dynamically disable/enable
        hasToggle: false, // does this tab need the table/chart toggle?

    },
    {
        label: "Loadings",
        component: Loadings,
        disabled: true, // dynamically disable/enable
        hasToggle: false, // does this tab need the table/chart toggle?

    },
   
];