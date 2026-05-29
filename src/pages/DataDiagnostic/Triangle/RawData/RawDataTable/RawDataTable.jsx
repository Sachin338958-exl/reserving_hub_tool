import { useEffect, useState } from "react";
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import './RawDataTable.scss';

const RawDataTable = () => {
  const [rowData, setRowData] = useState([]);
  const [columns, setColumns] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const response = await fetch(process.env.PUBLIC_URL + '/assets/data/tringle_raw_data.json');
      const data = await response.json();
      const years = Object.keys(data);
      const allMonths = Array.from(
        new Set(years.flatMap(year => Object.keys(data[year])))
      ).sort((a, b) => Number(a) - Number(b));
      const cols = [
        { header: "Year", field: "year" },
        ...allMonths.map(month => ({
          header: month,
          field: month
        }))
      ];
      setColumns(cols);
      const rows = years.map(year => {
        const row = { year };
        allMonths.forEach(month => {
          row[month] = data[year][month] ?? null;
        });
        return row;
      });
      setRowData(rows);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  return (
    <div className="RawDataTable-component">
      <DataTable value={rowData} responsiveLayout="scroll" selectionMode="multiple">
        {columns.map(col => (
          <Column key={col.field} field={col.field} header={col.header} />
        ))}
      </DataTable>
    </div>
  );
};

export default RawDataTable;
