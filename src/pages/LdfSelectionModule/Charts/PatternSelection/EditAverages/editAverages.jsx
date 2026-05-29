import React, { useMemo, useState } from "react";
import { Checkbox } from "primereact/checkbox";
import { Button } from "primereact/button";
import UserDefinedAvg from "./userDefinedAvg";
import { Dialog } from "primereact/dialog";

// const editAveragesApi = "https://dox7o4zo3n9sn.cloudfront.net/api/edit-averages";

const EditAverages = ({ selectedAvgMetrics,onSelectionChange }) => {
  const [showUserDefinedAvg, setShowUserDefinedAvg] = useState(false);
  const avgMetrics = React.useMemo(
    () => selectedAvgMetrics.map(({ key, display }) => ({ key, display })),
    [selectedAvgMetrics],
  );

  const handleSelectedAvgChange = (e) => {
    const { value, checked } = e;

    onSelectionChange((prev) =>
      prev.map((item) =>
        item.key === value ? { ...item, selected: checked } : item,
      ),
    );
  };

  const handleExcludeHiLowChange = (e) => {
    const { value, checked } = e;

    onSelectionChange((prev) =>
      prev.map((item) =>
        item.key === value ? { ...item, excludeHiLow: checked } : item,
      ),
    );
  };

  console.log("Selected Avg Metrics:", selectedAvgMetrics);

  return (
    <>
      <div >
        <div >
          {/* // className="edit-averages-panel"
          // style={{
          /   color: "#000",
          //   textAlign: "center",
          //   padding: "1rem",
          //   borderRadius: "0.5rem",
          //   boxShadow: "0 10px 30px rgba(0, 0, 0, 0.08)",
          }}/   //backgroundColor: "#fff",
          // */}
          {avgMetrics.length === 0 ? (
            <div>No Avg metrics found.</div>
          ) : (
            <div
              className="edit-averages-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 2fr 1fr",
                gap: "0.75rem",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  fontWeight: 700,
                  borderBottom: "1px solid #ddd",
                  paddingBottom: "0.5rem",
                }}
              >
                Averages
              </div>

              <div
                style={{
                  fontWeight: 700,
                  borderBottom: "1px solid #ddd",
                  paddingBottom: "0.5rem",
                }}
              >
                Include Hi/Low
              </div>

              <div
                style={{
                  fontWeight: 700,
                  borderBottom: "1px solid #ddd",
                  paddingBottom: "0.5rem",
                }}
              >
                Exclude Hi/Low
              </div>

              {avgMetrics.map((option) => (
                <React.Fragment key={option.key}>
                  <div
                    style={{
                      padding: "0.75rem 0",
                      borderBottom: "1px solid #f0f0f0",
                    }}
                  >
                    {option.display}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      padding: "0.75rem 0",
                      borderBottom: "1px solid #f0f0f0",
                    }}
                  >
                    <Checkbox
                      inputId={`edit-average-select-${option.key}`}
                      value={option.key}
                      checked={selectedAvgMetrics.some(
                        (item) => item.key === option.key && item.selected,
                      )}
                      onChange={handleSelectedAvgChange}
                    />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      padding: "0.75rem 0",
                      borderBottom: "1px solid #f0f0f0",
                    }}
                  >
                    <Checkbox
                      inputId={`edit-average-exclude-${option.key}`}
                      value={option.key}
                      checked={selectedAvgMetrics.some(
                        (item) => item.key === option.key && item.excludeHiLow,
                      )}
                      onChange={handleExcludeHiLowChange}
                    />
                  </div>
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
        <Dialog
          header="User Defined Average"
          visible={showUserDefinedAvg}
          style={{ width: "25vw", minWidth: "500px" }}
          contentStyle={{
            backgroundColor: "#fff",
            color: "#000",
            textAlign: "center",
            padding: "1rem",
          }}
          headerStyle={{ justifyContent: "center", textAlign: "center" }}
          modal
          onHide={() => setShowUserDefinedAvg(false)}
        >
          <UserDefinedAvg />
        </Dialog>
      </div>
      <div className="flex justify-content-between mt-4">
        <Button
          label="User Defined"
          className="p-button-text p-button-sm mt-4"
          onClick={() => setShowUserDefinedAvg(true)}
        />
        <Button
          label="Save & Apply"
          className="p-button-text p-button-sm mt-4"
          onClick={() => {
            console.log("Submit button clicked.");
          }}
        />
      </div>
    </>
  );
};

export default EditAverages;
