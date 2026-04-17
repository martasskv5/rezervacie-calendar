export interface RezervacieData {
	/** Reservation identifier */
	id?: string;
	/** Start date of the reservation from API */
	startDate: string;
	/** End date of the reservation from API */
	endDate: string;
	/** Number of used spaces from API */
	spacesUsed: number;
	/** Backward-compatible field used by older demo data */
	spaces?: number;
}
