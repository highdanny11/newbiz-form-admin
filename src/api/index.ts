import { z } from 'zod'
import { http } from './client'

type ApiSchemas<
  Req extends z.ZodType | undefined = undefined,
  Res extends z.ZodType = z.ZodType,
> = {
  request?: Req
  response: Res
}

async function parseWith<S extends z.ZodType>(
  schema: S,
  data: unknown,
  label: string,
): Promise<z.output<S>> {
  const result = schema.safeParse(data)
  if (!result.success) {
    throw new Error(`[${label}] Schema validation failed: ${result.error.message}`)
  }
  return result.data
}

export const api = {
  async get<Req extends z.ZodType | undefined, Res extends z.ZodType>(
    path: string,
    schemas: ApiSchemas<Req, Res>,
    params?: Req extends z.ZodType
      ? z.input<Req>
      : Record<string, string | number | boolean | undefined>,
    signal?: AbortSignal,
  ): Promise<z.output<Res>> {
    const validatedParams =
      schemas.request && params !== undefined
        ? await parseWith(schemas.request, params, `GET ${path} request`)
        : params
    const data = await http.get(path, {
      params: validatedParams as Record<string, string | number | boolean | undefined>,
      signal,
    })
    return parseWith(schemas.response, data, `GET ${path} response`)
  },

  async post<Req extends z.ZodType | undefined, Res extends z.ZodType>(
    path: string,
    schemas: ApiSchemas<Req, Res>,
    body?: Req extends z.ZodType ? z.input<Req> : unknown,
    signal?: AbortSignal,
  ): Promise<z.output<Res>> {
    const validatedBody =
      schemas.request && body !== undefined
        ? await parseWith(schemas.request, body, `POST ${path} request`)
        : body
    const data = await http.post(path, validatedBody, { signal })
    return parseWith(schemas.response, data, `POST ${path} response`)
  },

  async put<Req extends z.ZodType | undefined, Res extends z.ZodType>(
    path: string,
    schemas: ApiSchemas<Req, Res>,
    body?: Req extends z.ZodType ? z.input<Req> : unknown,
    signal?: AbortSignal,
  ): Promise<z.output<Res>> {
    const validatedBody =
      schemas.request && body !== undefined
        ? await parseWith(schemas.request, body, `PUT ${path} request`)
        : body
    const data = await http.put(path, validatedBody, { signal })
    return parseWith(schemas.response, data, `PUT ${path} response`)
  },

  async delete<Res extends z.ZodType>(
    path: string,
    schemas: Pick<ApiSchemas<undefined, Res>, 'response'>,
    signal?: AbortSignal,
  ): Promise<z.output<Res>> {
    const data = await http.delete(path, { signal })
    return parseWith(schemas.response, data, `DELETE ${path} response`)
  },
}
