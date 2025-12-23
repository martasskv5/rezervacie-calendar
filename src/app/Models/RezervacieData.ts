export interface RezervacieData {
    /** Start date of the reservation */
    start: Date;
    /** End date of the reservation */
    end: Date;
    /** Number of space used by this reservation */
    spaces: number;
    title?: string;
    description?: string;
}