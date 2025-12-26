export interface Range {
    /** Start date of the range */
    start: Date;
    /** End date of the range */
    end: Date;
    /** Array of free space associated with the range 
     ** Each entry corresponds to a day in the range
    */
    dailyFreeSpace: number[];
}