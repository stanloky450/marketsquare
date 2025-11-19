import Subdomain from '../models/Subdomain.js';
import { notFoundResponse } from '../utils/apiResponse.js';
import { logger } from '../utils/logger.js';

/**
 * Parse subdomain from hostname and attach vendor context
 */
export const parseSubdomain = async (req, res, next) => {
  try {
    const hostname = req.hostname || req.get('host')?.split(':')[0];

    if (!hostname) {
      return next();
    }

    // Extract subdomain from hostname
    // For example: vendorname.example.com -> vendorname
    const parts = hostname.split('.');

    // If it's a subdomain (more than 2 parts), extract it
    // Example: vendorname.example.com has 3 parts
    // Example: vendorname.example.co.uk has 4 parts (need to handle TLDs)

    let subdomainName = null;

    if (parts.length >= 3) {
      // Check if it's a common TLD with country code (e.g., .co.uk, .com.ng)
      const commonTLDs = ['co', 'com', 'org', 'net', 'gov', 'edu'];

      if (parts.length === 4 && commonTLDs.includes(parts[parts.length - 2])) {
        // vendorname.example.co.uk -> vendorname
        subdomainName = parts[0];
      } else if (parts.length === 3) {
        // vendorname.example.com -> vendorname
        subdomainName = parts[0];
      } else if (parts.length > 3) {
        // Just take the first part
        subdomainName = parts[0];
      }
    }

    // Skip if no subdomain or if it's 'www', 'api', 'admin', etc.
    const systemSubdomains = ['www', 'api', 'admin', 'app'];

    if (!subdomainName || systemSubdomains.includes(subdomainName)) {
      return next();
    }

    // Find subdomain in database
    const subdomain = await Subdomain.findByName(subdomainName);

    if (!subdomain) {
      logger.debug(`Subdomain not found: ${subdomainName}`);
      // Continue without vendor context (will show 404 or general storefront)
      return next();
    }

    // Check if subdomain's vendor is active
    if (subdomain.vendor.status !== 'active') {
      return notFoundResponse(
        res,
        'This vendor storefront is currently unavailable'
      );
    }

    // Attach vendor context to request
    req.vendorContext = {
      vendor: subdomain.vendor,
      subdomain: subdomain.name,
    };

    logger.debug(`Subdomain resolved: ${subdomainName} -> Vendor: ${subdomain.vendor.businessName}`);

    next();
  } catch (error) {
    logger.error('Subdomain parsing error:', error);
    // Don't fail the request, just continue without vendor context
    next();
  }
};

/**
 * Require vendor context (fail if not on a vendor subdomain)
 */
export const requireVendorContext = (req, res, next) => {
  if (!req.vendorContext) {
    return notFoundResponse(res, 'This route requires a vendor subdomain');
  }

  next();
};

/**
 * Check if request is on a vendor subdomain
 */
export const isVendorSubdomain = (req) => {
  return !!req.vendorContext;
};

export default {
  parseSubdomain,
  requireVendorContext,
  isVendorSubdomain,
};
