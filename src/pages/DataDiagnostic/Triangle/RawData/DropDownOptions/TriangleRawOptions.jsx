import React from 'react';
import triangleRawDataOptions from '../../../../../assets/data/triangleRawDataOptions.json';
import { Dropdown } from 'primereact/dropdown';

const tabKeyMap = [
	'Losses',
	'Premiums',
	'Exposure',
	'Claims Count',
	'Manual Inputs',
];

const TriangleRawOptions = ({ activeTabIndex, dropdownValue, setDropdownValue }) => {
	// Get options for current tab
	const getDropdownOptions = () => {
		const key = tabKeyMap[activeTabIndex];
		const options = triangleRawDataOptions["Raw Data"][key];
		if (!options) return [];
		return options.map(opt => ({ label: opt, value: opt }));
	};

	return (
		<Dropdown
			value={dropdownValue}
			onChange={e => setDropdownValue(e.value)}
			options={getDropdownOptions()}
			placeholder="Select an Option"
			className="w-full md:w-14rem"
			disabled={getDropdownOptions().length === 0}
		/>
	);
};

export default TriangleRawOptions;
