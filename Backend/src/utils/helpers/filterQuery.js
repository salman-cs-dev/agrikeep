
module.exports = {
  filterQuery: req => ({
    ...req.query,
    page: req.query.page ? Number(req.query.page) : 1,
    itemsPerPage: req.query.itemsPerPage
      ? Number(req.query.itemsPerPage)
      : req.query.itemsPerPage
        ? Number(req.query.itemsPerPage)
        : 10,
    getAll: req.query.getAll === 'true',
    searchText:
      req.query.searchText !== 'null' && req.query.searchText !== 'undefined' && req.query.searchText
        ? req.query.searchText
        : '',
    startDate:
      req.query.startDate !== 'null' && req.query.startDate !== 'undefined' && req.query.startDate
        ? req.query.startDate
        : '',
    parentOnly: req.query.parentOnly === 'true',
    endDate:
      req.query.endDate !== 'null' && req.query.endDate !== 'undefined' && req.query.endDate ? req.query.endDate : '',
    filterText:
      req.query.filterText !== 'null' && req.query.filterText !== 'undefined' && req.query.filterText
        ? req.query.filterText
        : '',
  }),
  pagination: (items = [], page = 1, totalItems = 0, itemsPerPage = 10, getAll = false) => {
    return {
      currentPage: page,
      hasNextPage: getAll === true ? false : itemsPerPage * page < totalItems,
      hasPreviousPage: page > 1,
      nextPage: page + 1,
      previousPage: page - 1,
      lastPage: Math.ceil(totalItems / itemsPerPage),
      totalItems,
    };
  },
}