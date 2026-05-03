export class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  buildFilter(filter = {}) {
    if (!this.model.schema.path("isDeleted") || filter.isDeleted !== undefined) {
      return filter;
    }

    return {
      isDeleted: false,
      ...filter
    };
  }

  findById(id, options = {}) {
    const filter = this.buildFilter({ _id: id });
    const query = this.model.findOne(filter);

    if (options.select) {
      query.select(options.select);
    }

    if (options.populate) {
      query.populate(options.populate);
    }

    return query;
  }

  findOne(filter, options = {}) {
    const query = this.model.findOne(this.buildFilter(filter));

    if (options.select) {
      query.select(options.select);
    }

    if (options.populate) {
      query.populate(options.populate);
    }

    return query;
  }

  async create(payload, options = {}) {
    const [document] = await this.model.create([{ ...payload }], {
      session: options.session || null
    });

    return document;
  }

  updateById(id, update, options = {}) {
    return this.model.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
      session: options.session || null
    });
  }

  list(filter = {}, listQuery = {}, options = {}) {
    const query = this.model.find(this.buildFilter(filter));

    if (listQuery.search && options.searchFields?.length) {
      query.find({
        $or: options.searchFields.map((field) => ({
          [field]: new RegExp(listQuery.search, "i")
        }))
      });
    }

    if (listQuery.sort) {
      query.sort(listQuery.sort);
    }

    if (typeof listQuery.skip === "number") {
      query.skip(listQuery.skip);
    }

    if (typeof listQuery.limit === "number") {
      query.limit(listQuery.limit);
    }

    if (listQuery.fields?.length) {
      query.select(listQuery.fields.join(" "));
    }

    if (options.populate) {
      query.populate(options.populate);
    }

    return query;
  }

  count(filter = {}) {
    return this.model.countDocuments(this.buildFilter(filter));
  }
}
