const generateUniqueId = require('../../src/utils/generateUniqueId');

describe('Generate Unique ID', () => {
   it('should generate an unique ID', () => {
       const id = generateUniqueId();

       expect(id).toHaveLength(8);
   })

   it('should generate an ID with 8 hexadecimal characters', () => {
       expect(generateUniqueId()).toMatch(/^[0-9a-f]{8}$/);
   })

   it('should generate a different ID on each call', () => {
       const ids = new Set(Array.from({ length: 50 }, generateUniqueId));

       expect(ids.size).toBe(50);
   })
});
