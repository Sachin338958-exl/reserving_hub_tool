import React, { useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { InputNumber } from "primereact/inputnumber";
import { Button } from "primereact/button";

export default function UserDefinedAvg() {
  const [avgType, setAvgType] = useState(null);
  const [noOfPeriods, setNoOfPeriods] = useState(null);
  const avgTypes = [
    { name: "Volume Average", id: 1 },
    { name: "Average", id: 2 },
  ];

  return (
    <>
    <div className="flex flex-row gap-2">
      <div>
        {/*className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-400" */}
        <label htmlFor="avgTypes"> Select Average Type </label>
        <Dropdown
          value={avgType}
          onChange={(e) => setAvgType(e.value)}
          options={avgTypes}
          optionLabel="name"
          className="w-full md:w-14rem"
        />
      </div>
      <div>
        <label htmlFor="noOfPeriods"> No. of Periods </label>
        <InputNumber
          id="noOfPeriods"
          value={noOfPeriods}
          onValueChange={(e) => setNoOfPeriods(e.value)}
          className="w-full md:w-14rem"
        />
      </div>
    </div>
    <div className="flex justify-content-between mt-4">
        <Button label="Submit" />
        <Button label="Cancel" />
    </div>
    </>
  );
}
